import { LabelBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';
import { Button } from '../../../../typings/decorators';
import type { ExtendedButtonInteraction } from '../../../../typings/types';

@Button({
  customId: 'connect_button',
  extras: {
    needConnection: false,
    cooldown: 1000 * 60 * 10,
  },
})
export default class ConnectButton {
  async execute(interaction: ExtendedButtonInteraction) {
    const connectionModal = new ModalBuilder()
      .setCustomId(`connect_modal`)
      .setTitle('› Connection')
      .addLabelComponents(
        new LabelBuilder()
          .setLabel('Sponsorship Code (Optional)')
          .setTextInputComponent(
            new TextInputBuilder().setCustomId('sponsorship_code').setStyle(TextInputStyle.Short).setRequired(false)
          ),
        new LabelBuilder()
          .setLabel('User Account Token')
          .setTextInputComponent(
            new TextInputBuilder().setCustomId('token').setStyle(TextInputStyle.Paragraph).setRequired(true)
          )
      );

    await interaction.showModal(connectionModal);
  }
}
