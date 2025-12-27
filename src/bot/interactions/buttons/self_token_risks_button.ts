import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MessageFlags,
  SeparatorBuilder,
  SeparatorSpacingSize,
  TextDisplayBuilder,
} from 'discord.js';
import { Button } from '../../../../typings/decorators';
import { Emojis } from '../../../../typings/enums';
import type { ExtendedButtonInteraction } from '../../../../typings/types';

@Button({
  customId: 'self_token_risks_button',
})
export default class SelfTokenRisksButton {
  async execute(interaction: ExtendedButtonInteraction) {
    const client = interaction.userClient!;
    const isFr = client.language === 'fr-FR';
    const color = client.color ?? undefined;

    const messageContainer = new ContainerBuilder().setAccentColor(color);

    messageContainer.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `> ${Emojis.Warn} Avant d'accéder à votre clef de compte utilisateur, assurez-vous de comprendre les risques ! Cliquez sur "__Afficher les risques__" pour en savoir plus.`
          : `> ${Emojis.Warn} Before accessing your user account token, make sure you understand the risks! Click on "__Show Risks__" to learn more.`
      )
    );

    const buttons = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setLabel(isFr ? 'Afficher les risques' : 'Show Risks')
        .setEmoji(Emojis.Info)
        .setStyle(ButtonStyle.Secondary)
        .setCustomId(`self_token_risks_button`)
        .setDisabled(true),
      new ButtonBuilder()
        .setLabel(isFr ? 'Afficher la clef' : 'Show Token')
        .setEmoji(Emojis.Unlock)
        .setStyle(ButtonStyle.Secondary)
        .setCustomId(`self_token_token_button`)
    );

    await interaction.update({ components: [messageContainer, buttons] });

    const risksContainer = new ContainerBuilder().setAccentColor(color);

    risksContainer.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `> ## ${Emojis.Info} Risques liés aux clefs de compte utilisateur`
          : `> ## ${Emojis.Info} Risks associated with user account tokens`
      )
    );

    const separator = new SeparatorBuilder().setDivider(false).setSpacing(SeparatorSpacingSize.Small);

    risksContainer.addSeparatorComponents(separator);
    risksContainer.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `> **Compromission du compte** : Toute personne en possession de votre clef peut accéder à votre compte Discord, ce qui peut entraîner des activités non autorisées, telles que l'envoi de messages, la modification des paramètres du compte, ou même la suppression de votre compte.`
          : `> **Account Compromise**: Anyone in possession of your token can access your Discord account, which may lead to unauthorized activities such as sending messages, changing account settings, or even deleting your account.`
      )
    );

    risksContainer.addSeparatorComponents(separator);
    risksContainer.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `> **Vol d'identité** : Un individu malveillant pourrait utiliser votre clef pour se faire passer pour vous, envoyant des messages ou interagissant avec d'autres utilisateurs en votre nom, ce qui pourrait nuire à votre réputation.`
          : `> **Identity Theft**: A malicious individual could use your token to impersonate you, sending messages or interacting with other users on your behalf, which could harm your reputation.`
      )
    );

    risksContainer.addSeparatorComponents(separator);
    risksContainer.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `> **Accès aux informations personnelles** : Votre compte Discord peut contenir des informations personnelles sensibles. La divulgation de votre clef pourrait permettre à des tiers d'accéder à ces informations, compromettant ainsi votre vie privée.`
          : `> **Access to Personal Information**: Your Discord account may contain sensitive personal information. Disclosing your token could allow third parties to access this information, thereby compromising your privacy.`
      )
    );

    risksContainer.addSeparatorComponents(separator);
    risksContainer.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `> **Violation des conditions d'utilisation** : L'utilisation non autorisée de comptes Discord par des tiers peut violer les conditions d'utilisation de Discord, ce qui pourrait entraîner la suspension ou la suppression de votre compte.`
          : `> **Violation of Terms of Service**: Unauthorized use of Discord accounts by third parties may violate Discord's terms of service, which could lead to the suspension or deletion of your account.`
      )
    );

    risksContainer.addSeparatorComponents(separator);
    risksContainer.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        isFr
          ? `-# Pour protéger votre compte, il est fortement recommandé de ne jamais partager votre clef de compte utilisateur avec quiconque et de prendre des mesures supplémentaires pour sécuriser votre compte, telles que l'activation de l'authentification à deux facteurs (2FA).`
          : `-# To protect your account, it is strongly recommended that you never share your user account token with anyone and take additional measures to secure your account, such as enabling two-factor authentication (2FA).`
      )
    );

    interaction.followUp({
      components: [risksContainer],
      flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
    });
  }
}
