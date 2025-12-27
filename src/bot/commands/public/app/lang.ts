import {
  ContainerBuilder,
  MessageFlags,
  SlashCommandBuilder,
  SlashCommandStringOption,
  TextDisplayBuilder,
} from 'discord.js';
import { Command } from '../../../../../typings/decorators';
import { Emojis } from '../../../../../typings/enums';
import type { ExtendedCommandInteraction, Language } from '../../../../../typings/types';
import { setLanguage } from '../../../../database/repositories/users.repo';

@Command({
  name: 'lang',
  description: "Changes the application's language.",
  descriptionLocalizations: { fr: "Change la langue de l'application." },
  options: (builder: SlashCommandBuilder) =>
    builder.addStringOption((option: SlashCommandStringOption) =>
      option
        .setName('language')
        .setDescription('The language to set for the application.')
        .setDescriptionLocalization('fr', "La langue à définir pour l'application.")
        .setRequired(true)
        .addChoices({ name: '› English', value: 'en-US' }, { name: '› Français', value: 'fr-FR' })
    ),
  extras: {
    cooldown: 5000,
  },
})
export default class LangCommand {
  async execute(interaction: ExtendedCommandInteraction) {
    const chosenLanguage = interaction.options.getString('language', true) as Language;
    const client = interaction.userClient!;
    const currentLanguage = client.language || 'en-US';
    const isFr = currentLanguage === 'fr-FR';

    const container = new ContainerBuilder().setAccentColor(client.color ?? undefined);

    if (chosenLanguage === currentLanguage) {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          isFr
            ? `> ${Emojis.Info} La langue de l'application est déjà définie sur : \`\`${chosenLanguage}\`\` !`
            : `> ${Emojis.Info} The application's language is already set to: \`\`${chosenLanguage}\`\`!`
        )
      );

      interaction.reply({
        components: [container],
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
      });
      return;
    }

    await setLanguage(client.user.id, chosenLanguage);
    client.language = chosenLanguage;

    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `> ${Emojis.Tasks} La langue de l'application est maintenant définie sur : \`\`${chosenLanguage}\`\` !`
          : `> ${Emojis.Tasks} The application's language is now set to: \`\`${chosenLanguage}\`\`!`
      )
    );

    interaction.reply({
      components: [container],
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
    });
  }
}
