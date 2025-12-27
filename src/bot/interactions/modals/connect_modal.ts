import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from 'discord.js';
import { Modal } from '../../../../typings/decorators';
import { ConnectionStatus, Emojis } from '../../../../typings/enums';
import type { ExtendedModalSubmitInteraction } from '../../../../typings/types';
import { manager } from '../../../clients/manager';

@Modal({
  customId: 'connect_modal',
  extras: {
    needConnection: false,
  },
})
export default class ConnectModal {
  async execute(interaction: ExtendedModalSubmitInteraction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const userToken = interaction.fields.getTextInputValue('token');
    const { client, status } = await manager.connectUser(userToken);
    const isFr = interaction.locale === 'fr';

    const messageContainer = new ContainerBuilder().setAccentColor(interaction.userClient?.color ?? undefined);

    if (status === ConnectionStatus.AlreadyConnected) {
      messageContainer.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Info} Vous êtes déjà connecté à l'application !`
            : `> ${Emojis.Info} You are already connected to the app!`
        )
      );
    } else if (status === ConnectionStatus.InvalidToken) {
      messageContainer.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Cross} Le jeton d'utilisateur fourni est invalide !`
            : `> ${Emojis.Cross} The provided user account token is invalid!`
        )
      );
    } else if (status === ConnectionStatus.Success && client) {
      messageContainer.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Emoji} Vous avez été connecté avec succès !`
            : `> ${Emojis.Emoji} You have been successfully connected!`
        )
      );
    } else {
      messageContainer.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Code} Une erreur est survenue lors de la connexion du compte utilisateur !`
            : `> ${Emojis.Code} An error occurred while connecting the user account!`
        )
      );
    }

    await interaction.editReply({
      flags: MessageFlags.IsComponentsV2,
      components: [messageContainer],
    });
  }
}
