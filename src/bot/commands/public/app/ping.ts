import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from 'discord.js';
import { Command } from '../../../../../typings/decorators';
import { Emojis } from '../../../../../typings/enums';
import type { ExtendedCommandInteraction } from '../../../../../typings/types';

@Command({
  name: 'ping',
  description: "Shows the application's latency.",
  descriptionLocalizations: { fr: "Affiches la latence de l'application." },
  extras: {
    cooldown: false,
  },
})
export default class PingCommand {
  async execute(interaction: ExtendedCommandInteraction) {
    const client = interaction.userClient!;
    const isFr = client.language === 'fr-FR';

    const container = new ContainerBuilder()
      .setAccentColor(client.color ?? undefined)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Grades} Voici la latence de l'application : __***${interaction.bot.ws.ping}ms***__.`
            : `> ${Emojis.Grades} Here is the application's latency: __***${interaction.bot.ws.ping}ms***__.`
        )
      );

    interaction.reply({
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      components: [container],
    });
  }
}
