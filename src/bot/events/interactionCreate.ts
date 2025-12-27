import {
  Collection,
  ContainerBuilder,
  Events,
  MessageFlags,
  TextDisplayBuilder,
  type Interaction,
  type WebhookClient,
} from 'discord.js';
import { Emojis } from '../../../typings/enums';
import type { Bot } from '../../../typings/interfaces';
import type {
  Button,
  ExtendedAutocompleteInteraction,
  ExtendedButtonInteraction,
  ExtendedCommandInteraction,
  ExtendedModalSubmitInteraction,
  ExtendedSelectMenuInteraction,
  ModalSubmit,
  SelectMenu,
} from '../../../typings/types';
import { manager } from '../../clients/manager';
import { DEFAULT_COOLDOWN_MS } from '../../common/constants';
import retrieveEnvironmentVariables from '../../env';
import { commands } from '../commands/loader';
import { interactions } from '../interactions/loader';

const interactionCooldowns = new Collection<string, Collection<string, number>>();

export const event = {
  name: Events.InteractionCreate,
  once: false,
  execute: async (interaction: Interaction, bot: Bot, webhookClient: WebhookClient) => {
    const client = manager.getClient(interaction.user.id);
    const isFr = client?.language === 'fr-FR' || interaction.locale === 'fr';

    if (interaction.isButton() || interaction.isAnySelectMenu() || interaction.isModalSubmit()) {
      const interactionHandler = interactions.get(interaction.customId);
      if (!interactionHandler) return;

      const componentInteraction = interaction as
        | ExtendedButtonInteraction
        | ExtendedSelectMenuInteraction
        | ExtendedModalSubmitInteraction;
      componentInteraction.webhookClient = webhookClient;
      componentInteraction.bot = bot;
      componentInteraction.userClient = client;

      if ((interactionHandler.extras?.needConnection ?? true) && !client) {
        return interaction.reply({
          flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
          components: [
            new ContainerBuilder().addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                isFr
                  ? `> ${Emojis.Cross} Pour utiliser cette interaction vous devez connecter votre compte à l'application.`
                  : `> ${Emojis.Cross} You need to connect your account to the application to use this interaction.`
              )
            ),
          ],
        });
      }

      const cooldownKey = `interaction:${interaction.customId}`;
      if (!interactionCooldowns.has(cooldownKey)) interactionCooldowns.set(cooldownKey, new Collection());

      const currentTime = Date.now();
      const timestamps = interactionCooldowns.get(cooldownKey)!;
      const cooldownAmount = Number(interactionHandler.extras?.cooldown ?? DEFAULT_COOLDOWN_MS);

      if (timestamps.has(interaction.user.id)) {
        const expirationTime = timestamps.get(interaction.user.id)! + cooldownAmount;
        if (currentTime < expirationTime) {
          const expiredTimestamp = Math.round(expirationTime / 1000);
          return interaction.reply({
            flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
            components: [
              new ContainerBuilder().addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                  isFr
                    ? `> ${Emojis.Clock} Veuillez patienter avant de pouvoir réutiliser cette interaction. Vous pourrez l'utiliser à nouveau <t:${expiredTimestamp}:R>.`
                    : `> ${Emojis.Clock} Please wait before you can reuse this interaction. You will be able to use it again <t:${expiredTimestamp}:R>.`
                )
              ),
            ],
          });
        }
      }

      timestamps.set(interaction.user.id, currentTime);
      setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

      try {
        if (interaction.isButton())
          await (interactionHandler as Button).execute(componentInteraction as ExtendedButtonInteraction);
        else if (interaction.isAnySelectMenu())
          await (interactionHandler as SelectMenu).execute(componentInteraction as ExtendedSelectMenuInteraction);
        else await (interactionHandler as ModalSubmit).execute(componentInteraction as ExtendedModalSubmitInteraction);
      } catch (error) {
        console.error(error);
        const payload = {
          flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
          components: [
            new ContainerBuilder().addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                isFr
                  ? `> ${Emojis.Code} Une erreur est survenue lors de l'exécution de cette interaction !`
                  : `> ${Emojis.Code} There was an error while executing this interaction!`
              )
            ),
          ],
        };
        if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
        else await interaction.reply(payload);
      }
      return;
    }

    let commandKey = interaction.commandName;
    if (interaction.isChatInputCommand() || interaction.isAutocomplete()) {
      const subCommand = interaction.options.getSubcommand(false);
      if (subCommand) commandKey = `${interaction.commandName}.${subCommand}`;
    }

    if (interaction.isAutocomplete()) {
      const commandEntry = commands.get(commandKey);
      if (!commandEntry?.command.autocomplete) return;
      const autocompleteInteraction = interaction as ExtendedAutocompleteInteraction;
      autocompleteInteraction.webhookClient = webhookClient;
      autocompleteInteraction.bot = bot;
      autocompleteInteraction.userClient = client;
      await commandEntry.command.autocomplete(autocompleteInteraction);
      return;
    }

    if (!interaction.isChatInputCommand()) return;

    const commandEntry = commands.get(commandKey);
    if (!commandEntry) return;
    const { command } = commandEntry;

    const commandInteraction = interaction as ExtendedCommandInteraction;
    commandInteraction.webhookClient = webhookClient;
    commandInteraction.bot = bot;
    commandInteraction.userClient = client;

    if ((command.extras?.needConnection ?? true) && !client) {
      return interaction.reply({
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
        components: [
          new ContainerBuilder().addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              isFr
                ? `> ${Emojis.Cross} Pour utiliser cette commande vous devez connecter votre compte à l'application.`
                : `> ${Emojis.Cross} You need to connect your account to the application to use this command.`
            )
          ),
        ],
      });
    }

    const { guildId } = retrieveEnvironmentVariables();
    const guild = bot.guilds.cache.get(guildId);
    if (guild && guild.members.cache.map(() => true).length > 1 && !guild.members.cache.has(interaction.user.id)) {
      const invitableChannel = guild.channels.cache.find(
        (channel) => (channel.isTextBased() || channel.isVoiceBased()) && !channel.isThread()
      );
      const invite = await guild.invites.create(invitableChannel!, { maxAge: 0, maxUses: 1, unique: true });
      return interaction.reply({
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
        components: [
          new ContainerBuilder().addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              isFr
                ? `> ${Emojis.Cross} Pour utiliser cette commande vous devez être membre du [serveur de l'application](${invite.url}).`
                : `> ${Emojis.Cross} You need to be a member of the [application server](${invite.url}) to use this command.`
            )
          ),
        ],
      });
    }

    if (!interactionCooldowns.has(commandKey)) interactionCooldowns.set(commandKey, new Collection());

    const currentTime = Date.now();
    const timestamps = interactionCooldowns.get(commandKey)!;
    const cooldownAmount = Number(command.extras?.cooldown ?? DEFAULT_COOLDOWN_MS);

    if (timestamps.has(interaction.user.id)) {
      const expirationTime = timestamps.get(interaction.user.id)! + cooldownAmount;
      if (currentTime < expirationTime) {
        const expiredTimestamp = Math.round(expirationTime / 1000);
        return interaction.reply({
          flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
          components: [
            new ContainerBuilder().addTextDisplayComponents(
              new TextDisplayBuilder().setContent(
                isFr
                  ? `> ${Emojis.Warn} Veuillez patienter avant d'utiliser cette interaction. Vous pourrez l'utiliser à nouveau <t:${expiredTimestamp}:R>.`
                  : `> ${Emojis.Warn} Please wait before using this interaction. You can use it again <t:${expiredTimestamp}:R>.`
              )
            ),
          ],
        });
      }
    }

    timestamps.set(interaction.user.id, currentTime);
    setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

    try {
      await command.execute(commandInteraction);
    } catch (error) {
      console.error(error);
      const payload = {
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
        components: [
          new ContainerBuilder().addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              isFr
                ? `> ${Emojis.Code} Une erreur est survenue lors de l'exécution de cette commande !`
                : `> ${Emojis.Code} There was an error while executing this command!`
            )
          ),
        ],
      };
      if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
      else await interaction.reply(payload);
    }
  },
};
