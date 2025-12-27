import { MessageFlags, PermissionFlagsBits, SlashCommandBuilder, SlashCommandStringOption } from 'discord.js';
import { Command } from '../../../../typings/decorators';
import type { ExtendedCommandInteraction } from '../../../../typings/types';
import { manager } from '../../../clients/manager';

@Command({
  name: 'disconnect',
  description: 'Disconnect a user account from the application.',
  descriptionLocalizations: { fr: "Déconnecte un compte utilisateur de l'application." },
  options: (builder: SlashCommandBuilder) =>
    builder.addStringOption((option: SlashCommandStringOption) =>
      option
        .setName('target')
        .setDescription('The user account to disconnect.')
        .setDescriptionLocalization('fr', 'Le compte utilisateur à déconnecter.')
        .setRequired(true)
        .setAutocomplete(true)
    ),
  permissions: PermissionFlagsBits.Administrator,
  devOnly: true,
  needConnection: false,
  cooldown: 300000,
})
export default class DisconnectCommand {
  autocomplete(interaction: any) {
    interaction.respond(
      Array.from(manager.sessions.keys()).map((userId) => {
        const client = manager.getClient(userId);
        return {
          name: client ? `› ${client.user?.username} (${client.user?.id})` : userId,
          value: userId,
        };
      })
    );
  }

  async execute(interaction: ExtendedCommandInteraction) {
    const targetUserIdentifier = interaction.options.getString('target', true);
    const success = await manager.disconnectUser(targetUserIdentifier);

    if (!success) {
      interaction.reply({
        flags: MessageFlags.Ephemeral,
        content: '> No connected user account with the provided ID!',
      });
      return;
    }

    interaction.reply({ content: '> The user account has been successfully disconnected!' });
  }
}
