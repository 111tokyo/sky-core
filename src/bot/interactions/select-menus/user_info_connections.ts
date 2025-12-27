import { ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } from 'discord.js';
import { SelectMenu } from '../../../../typings/decorators';
import { Emojis } from '../../../../typings/enums';
import type { ExtendedStringSelectMenuInteraction } from '../../../../typings/types';

@SelectMenu({
  customId: 'user_info_connections',
})
export default class UserInfoConnectionsSelectMenu {
  async execute(interaction: ExtendedStringSelectMenuInteraction) {
    const connectionUrl = interaction.values[0];
    if (!connectionUrl) return;

    const selectedConnectionOption = interaction.component.options.find((o) => o.value === connectionUrl);
    const messageContainer = interaction.message.components[0]!.toJSON() as any;
    const isNoUrl = connectionUrl.startsWith('no_url');

    const linkButton = new ButtonBuilder()
      .setLabel(
        selectedConnectionOption!.label.slice(0, 25) + (selectedConnectionOption!.label.length > 25 ? '...' : '')
      )
      .setEmoji(Emojis.Link)
      .setStyle(ButtonStyle.Link)
      .setDisabled(isNoUrl)
      .setURL(isNoUrl ? 'https://discord.com' : connectionUrl);

    await interaction.update({
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      components: [messageContainer, new ActionRowBuilder<ButtonBuilder>().addComponents(linkButton)],
    });
  }
}
