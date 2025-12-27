import { PermissionFlagsBits, SlashCommandBuilder, SlashCommandStringOption } from 'discord.js';
import { Command } from '../../../../typings/decorators';
import { ConnectionStatus } from '../../../../typings/enums';
import type { ExtendedCommandInteraction } from '../../../../typings/types';
import { manager } from '../../../clients/manager';

@Command({
  name: 'connect',
  description: 'Connect a new user account to the application.',
  descriptionLocalizations: { fr: "Connecte un nouveau compte utilisateur à l'application." },
  options: (builder: SlashCommandBuilder) =>
    builder.addStringOption((option: SlashCommandStringOption) =>
      option
        .setName('token')
        .setDescription('The token of the user account to connect.')
        .setDescriptionLocalization('fr', 'Le token du compte utilisateur à connecter.')
        .setRequired(true)
    ),
  permissions: PermissionFlagsBits.Administrator,
  devOnly: true,
  needConnection: false,
  cooldown: 60000,
})
export default class ConnectCommand {
  async execute(interaction: ExtendedCommandInteraction) {
    await interaction.deferReply();
    const userToken = interaction.options.getString('token', true);
    const { client, status } = await manager.connectUser(userToken);

    if (status === ConnectionStatus.AlreadyConnected) {
      interaction.editReply({ content: '> This user account is already connected!' });
      return;
    }

    if (status === ConnectionStatus.InvalidToken) {
      interaction.editReply({ content: '> The provided token is invalid!' });
      return;
    }

    if (status === ConnectionStatus.Success && client) {
      interaction.editReply({
        content: `> The user account ${client.user?.username} has been successfully connected!`,
      });
      return;
    }

    interaction.editReply({ content: '> An error occurred while connecting the user account!' });
  }
}
