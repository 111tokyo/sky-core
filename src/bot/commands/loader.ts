import {
  ApplicationIntegrationType,
  InteractionContextType,
  REST,
  Routes,
  SlashCommandBuilder,
  SlashCommandSubcommandBuilder,
} from 'discord.js';
import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import 'reflect-metadata';
import type { Command } from '../../../typings/types';
import { logger } from '../../common/utils';
import retrieveEnvironmentVariables from '../../env';

export const commands = new Map<string, { command: Command; category: string }>();

export const loadCommands = async () => {
  const commandsPath = join(__dirname);
  const categories = ['public', 'admin'];

  for (const category of categories) {
    const categoryPath = join(commandsPath, category);
    try {
      if (!statSync(categoryPath).isDirectory()) continue;
    } catch {
      continue;
    }

    const entries = readdirSync(categoryPath);

    for (const entry of entries) {
      const entryPath = join(categoryPath, entry);
      const stats = statSync(entryPath);

      if (stats.isDirectory()) {
        const parentName = entry;
        const subFiles = readdirSync(entryPath).filter((file) => file.endsWith('.ts') || file.endsWith('.js'));

        for (const file of subFiles) {
          const commandModule = await import(join(entryPath, file));
          const CommandClass = commandModule.default;
          if (!CommandClass) continue;

          let command: Command;
          if (typeof CommandClass === 'function') {
            const instance = new CommandClass();
            const metadata = Reflect.getMetadata('command', CommandClass);
            if (metadata) {
              command = {
                data: new SlashCommandSubcommandBuilder()
                  .setName(metadata.name)
                  .setDescription(metadata.description)
                  .setDescriptionLocalizations(metadata.descriptionLocalizations || {}),
                extras: {
                  permissions: metadata.permissions,
                  devOnly: metadata.devOnly,
                  needConnection: metadata.needConnection,
                  cooldown: metadata.cooldown,
                },
                execute: instance.execute.bind(instance),
                autocomplete: instance.autocomplete ? instance.autocomplete.bind(instance) : undefined,
              };
              if (metadata.options && typeof metadata.options === 'function') {
                metadata.options(command.data);
              }
            } else {
              command = instance; 
            }
          } else {
            command = CommandClass;
          }

          if (command && command.data instanceof SlashCommandSubcommandBuilder) {
            commands.set(`${parentName}.${command.data.name}`, {
              command,
              category,
            });
          }
        }
      } else if (entry.endsWith('.ts') || entry.endsWith('.js')) {
        const commandModule = await import(entryPath);
        const CommandClass = commandModule.default;
        if (!CommandClass) continue;

        let command: Command;
        if (typeof CommandClass === 'function') {
          const instance = new CommandClass();
          const metadata = Reflect.getMetadata('command', CommandClass);
          if (metadata) {
            command = {
              data: new SlashCommandBuilder()
                .setName(metadata.name)
                .setDescription(metadata.description)
                .setDescriptionLocalizations(metadata.descriptionLocalizations || {}),
              extras: {
                permissions: metadata.permissions,
                devOnly: metadata.devOnly,
                needConnection: metadata.needConnection,
                cooldown: metadata.cooldown,
              },
              execute: instance.execute.bind(instance),
              autocomplete: instance.autocomplete ? instance.autocomplete.bind(instance) : undefined,
            };
            if (metadata.options) {
              if (typeof metadata.options === 'function') {
                metadata.options(command.data);
              } else if (Array.isArray(metadata.options)) {
                metadata.options.forEach((opt: any) => (command.data as any).options.push(opt));
              }
            }
          } else {
            command = instance;
          }
        } else {
          command = CommandClass;
        }

        if (command && command.data instanceof SlashCommandBuilder) {
          commands.set(command.data.name, { command, category });
        }
      }
    }
  }
};

export const registerCommands = async (client: any) => {
  const rest = new REST().setToken(retrieveEnvironmentVariables().discordToken);

  const publicCommandsBody: any[] = [];
  const adminCommandsBody: any[] = [];

  const processCommand = (cmdData: SlashCommandBuilder, category: string) => {
    if (category === 'public') {
      cmdData.setIntegrationTypes([ApplicationIntegrationType.UserInstall]);
      cmdData.setContexts([
        InteractionContextType.Guild,
        InteractionContextType.BotDM,
        InteractionContextType.PrivateChannel,
      ]);
      publicCommandsBody.push(cmdData.toJSON());
    } else {
      cmdData.setIntegrationTypes([ApplicationIntegrationType.GuildInstall]);
      cmdData.setContexts([InteractionContextType.Guild]);
      adminCommandsBody.push(cmdData.toJSON());
    }
  };

  for (const [name, { command: cmd, category }] of commands) {
    if (!name.includes('.')) {
      if (cmd.data instanceof SlashCommandBuilder) {
        processCommand(cmd.data, category);
      }
    }
  }

  const parents = new Map<string, { subs: any[]; category: string }>();

  for (const [name, { command: cmd, category }] of commands) {
    if (name.includes('.')) {
      const [parentName] = name.split('.');
      if (!parents.has(parentName!)) {
        parents.set(parentName!, { subs: [], category });
      }
      parents.get(parentName!)!.subs.push(cmd.data);
    }
  }

  for (const [parentName, { subs, category }] of parents) {
    const parentCommand = new SlashCommandBuilder().setName(parentName).setDescription(`Commands for ${parentName}`);

    for (const sub of subs) {
      parentCommand.addSubcommand(() => sub);
    }

    processCommand(parentCommand, category);
  }

  try {
    logger.info('Started refreshing application (/) commands.');

    if (publicCommandsBody.length > 0) {
      await rest.put(Routes.applicationCommands(client.user.id), {
        body: publicCommandsBody,
      });
      logger.info(`Successfully reloaded ${publicCommandsBody.length} public (User Install) commands.`);
    }

    if (retrieveEnvironmentVariables().guildId && adminCommandsBody.length > 0) {
      await rest.put(Routes.applicationGuildCommands(client.user.id, retrieveEnvironmentVariables().guildId), {
        body: adminCommandsBody,
      });
      logger.info(
        `Successfully reloaded ${adminCommandsBody.length} admin (Guild Install) commands to guild ${
          retrieveEnvironmentVariables().guildId
        }.`
      );
    } else if (adminCommandsBody.length > 0) {
      logger.warn('Admin commands found but no DEV_GUILD_ID specified in env. Admin commands were skipped.');
    }
  } catch (error: any) {
    if (error.code === 50001) {
      logger.warn(
        "Missing Access: The bot cannot register commands in the specified guild. Check if the bot is in the guild and has the 'applications.commands' scope."
      );
    } else {
      logger.error(error);
    }
  }
};
