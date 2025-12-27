import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from 'discord.js';
import { Button } from '../../../../typings/decorators';
import { Emojis } from '../../../../typings/enums';
import type { ExtendedButtonInteraction } from '../../../../typings/types';

@Button({
  customId: 'self_token_token_button',
})
export default class SelfTokenTokenButton {
  async execute(interaction: ExtendedButtonInteraction) {
    const client = interaction.userClient!;
    const userToken = client.token;
    const isFr = client.language === 'fr-FR';

    const messageContainer = new ContainerBuilder()
      .setAccentColor(client.color ?? undefined)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Password} Votre clef de compte est : ||${userToken}||`
            : `> ${Emojis.Password} Your user account token is: ||${userToken}||.`
        )
      );

    interaction.update({
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      components: [messageContainer],
    });
  }
}
