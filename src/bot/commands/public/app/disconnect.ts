import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MessageFlags,
  TextDisplayBuilder,
} from 'discord.js';
import { Command } from '../../../../../typings/decorators';
import { Emojis } from '../../../../../typings/enums';
import type { ExtendedCommandInteraction } from '../../../../../typings/types';

@Command({
  name: 'disconnect',
  description: 'Disconnects the user account from the application.',
  descriptionLocalizations: { fr: "Déconnecte le compte utilisateur de l'application." },
})
export default class DisconnectCommand {
  async execute(interaction: ExtendedCommandInteraction) {
    const client = interaction.userClient!;
    const isFr = client.language === 'fr-FR';

    const container = new ContainerBuilder()
      .setAccentColor(client.color ?? undefined)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Warn} Attention, cette action est irréversible, vous n'aurez plus accès aux commandes, mais vous pourrez toujours vous reconnecter. Toutes vos données seront supprimées de l'application. Est-ce que vous souhaitez continuer ?`
            : `> ${Emojis.Warn} Be careful, this action is irreversible, you will no longer have access to your account, but you can always reconnect. All your data will be deleted from the application. Do you want to continue?`
        )
      );

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId('app_disconnect_button')
        .setLabel(isFr ? 'Se déconnecter' : 'Disconnect')
        .setEmoji(Emojis.Logout)
        .setStyle(ButtonStyle.Secondary)
    );

    interaction.reply({
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      components: [container, row],
    });
  }
}
