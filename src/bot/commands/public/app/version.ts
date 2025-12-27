import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from 'discord.js';
import { version } from '../../../../../package.json';
import { Command } from '../../../../../typings/decorators';
import { Emojis } from '../../../../../typings/enums';
import type { ExtendedCommandInteraction } from '../../../../../typings/types';

@Command({
  name: 'version',
  description: "Shows the application's version.",
  descriptionLocalizations: { fr: "Affiche la version de l'application." },
  extras: {
    cooldown: false,
  },
})
export default class VersionCommand {
  async execute(interaction: ExtendedCommandInteraction) {
    const client = interaction.userClient!;
    const isFr = client.language === 'fr-FR';

    const container = new ContainerBuilder()
      .setAccentColor(client.color ?? undefined)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Code} La version de l'application est : __***v${version}***__.`
            : `> ${Emojis.Code} The application version is: __***v${version}***__.`
        )
      );

    interaction.reply({
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      components: [container],
    });
  }
}
