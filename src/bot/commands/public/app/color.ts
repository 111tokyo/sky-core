import {
  ContainerBuilder,
  MessageFlags,
  SlashCommandBuilder,
  SlashCommandStringOption,
  TextDisplayBuilder,
} from 'discord.js';
import { Command } from '../../../../../typings/decorators';
import { Emojis } from '../../../../../typings/enums';
import type { ExtendedCommandInteraction } from '../../../../../typings/types';
import { setColor } from '../../../../database/repositories/users.repo';

@Command({
  name: 'color',
  description: "Changes the application's color.",
  descriptionLocalizations: { fr: "Change la couleur de l'application." },
  options: (builder: SlashCommandBuilder) =>
    builder.addStringOption((option: SlashCommandStringOption) =>
      option
        .setName('hex_code')
        .setDescription('The color to set for the application in hex format.')
        .setDescriptionLocalization('fr', "La couleur à définir pour l'application au format hexadécimal.")
        .setRequired(true)
    ),
  extras: {
    cooldown: 5000,
  },
})
export default class ColorCommand {
  async execute(interaction: ExtendedCommandInteraction) {
    const hexCode = interaction.options.getString('hex_code', true);
    const cleanedHex = hexCode.replace(/^#/, '');
    const decimalColor = /^[0-9A-Fa-f]{6}$/.test(cleanedHex) ? parseInt(cleanedHex, 16) : null;
    const client = interaction.userClient!;
    const isFr = client.language === 'fr-FR';

    if (decimalColor === null) {
      const container = new ContainerBuilder().addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Cross} Le code hexadécimal fourni est invalide. Veuillez utiliser un format valide (ex: #FFFFFF ou FFFFFF).`
            : `> ${Emojis.Cross} The provided hex code is invalid. Please use a valid format (e.g., #FFFFFF or FFFFFF).`
        )
      );

      await interaction.reply({
        components: [container],
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      });
      return;
    }

    if (decimalColor === client.color) {
      const container = new ContainerBuilder()
        .setAccentColor(client.color)
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            isFr
              ? `> ${Emojis.Info} La couleur de l'application est déjà \`\`${hexCode}\`\` !`
              : `> ${Emojis.Info} The application's color is already \`\`${hexCode}\`\`!`
          )
        );

      await interaction.reply({
        components: [container],
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      });
      return;
    }

    await setColor(client.user.id, decimalColor);
    client.color = decimalColor;

    const container = new ContainerBuilder()
      .setAccentColor(decimalColor)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Palette} La couleur de l'application est maintenant : \`\`${hexCode}\`\` !`
            : `> ${Emojis.Palette} The application's color is now: \`\`${hexCode}\`\`!`
        )
      );

    await interaction.reply({
      components: [container],
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
    });
  }
}
