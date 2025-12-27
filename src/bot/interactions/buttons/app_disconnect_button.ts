import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from 'discord.js';
import { Button } from '../../../../typings/decorators';
import { Emojis } from '../../../../typings/enums';
import type { ExtendedButtonInteraction } from '../../../../typings/types';
import { manager } from '../../../clients/manager';

@Button({
  customId: 'app_disconnect_button',
})
export default class AppDisconnectButton {
  async execute(interaction: ExtendedButtonInteraction) {
    const client = interaction.userClient!;
    const isFr = client.language === 'fr-FR';

    const messageContainer = new ContainerBuilder()
      .setAccentColor(client.color ?? undefined)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Check} Vous avez été déconnecté avec succès ! Toutes vos données ont été supprimées de l'application.`
            : `> ${Emojis.Check} You have been successfully disconnected! All your data has been deleted from the application.`
        )
      );

    await manager.disconnectUser(client.user.id);

    interaction.update({
      components: [messageContainer],
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
    });
  }
}
