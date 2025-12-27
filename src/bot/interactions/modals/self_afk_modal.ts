import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from 'discord.js';
import { Modal } from '../../../../typings/decorators';
import { Emojis } from '../../../../typings/enums';
import type { ExtendedModalSubmitInteraction } from '../../../../typings/types';
import { enableAfk } from '../../../database/repositories/users.repo';

@Modal({
  customId: 'self_afk_modal',
})
export default class AfkModal {
  async execute(interaction: ExtendedModalSubmitInteraction) {
    const client = interaction.userClient!;
    const isFr = client.language === 'fr-FR';
    const afkDuration = interaction.fields.getStringSelectValues('afk_duration')[0]!;
    const afkMessage = interaction.fields.getTextInputValue('afk_message');

    await enableAfk(client.user.id, afkMessage, isNaN(Number(afkDuration)) ? afkDuration : Number(afkDuration));

    const messageContainer = new ContainerBuilder()
      .setAccentColor(client.color)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Moon} Votre statut Afk est maintenant : \`\`enable\`\` !`
            : `> ${Emojis.Moon} Your Afk status is now: \`\`enable\`\`!`
        )
      );

    await interaction.reply({
      components: [messageContainer],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }
}
