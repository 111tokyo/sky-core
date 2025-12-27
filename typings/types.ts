import type { Message } from 'discord-sb.js';
import type {
  AnySelectMenuInteraction,
  ButtonInteraction,
  ChatInputCommandInteraction,
  AutocompleteInteraction as DiscordAutocompleteInteraction,
  ModalSubmitInteraction,
  PermissionResolvable,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandBuilder,
  StringSelectMenuInteraction,
  WebhookClient,
} from 'discord.js';
import type { Bot, Client } from './interfaces';

export type Language = 'en-US' | 'fr-FR';
export type Theme = 'light' | 'dark';

export type Subscription = {
  expireDate: Date | null;
  active: boolean;
};

export type Afk = {
  message: string | null;
  isAfk: boolean;
  messages: Message[];
  duration: number | string | null;
};

export type HypeSquadHouses = 'HOUSE_BRAVERY' | 'HOUSE_BRILLIANCE' | 'HOUSE_BALANCE';

export type Status = {
  emoji: string | null;
  text: string | null;
};

export type NewUserRegistrationData = {
  id: string;
  name: string;
  language: Language;
  token: string;
};

export type ExtendedCommandInteraction = ChatInputCommandInteraction<'cached'> & {
  webhookClient: WebhookClient;
  bot: Bot;
  userClient?: Client;
};

export type ExtendedAutocompleteInteraction = DiscordAutocompleteInteraction<'cached'> & {
  webhookClient: WebhookClient;
  bot: Bot;
  userClient?: Client;
};

export type ExtendedButtonInteraction = ButtonInteraction<'cached'> & {
  webhookClient: WebhookClient;
  bot: Bot;
  userClient?: Client;
};

export type ExtendedSelectMenuInteraction = AnySelectMenuInteraction<'cached'> & {
  webhookClient: WebhookClient;
  bot: Bot;
  userClient?: Client;
};

export type ExtendedStringSelectMenuInteraction = StringSelectMenuInteraction<'cached'> & {
  webhookClient: WebhookClient;
  bot: Bot;
  userClient?: Client;
};

export type ExtendedModalSubmitInteraction = ModalSubmitInteraction<'cached'> & {
  webhookClient: WebhookClient;
  bot: Bot;
  userClient?: Client;
};

export type Button = {
  customId: string;
  extras?: {
    permissions?: PermissionResolvable;
    inGuildOnly?: boolean;
    inGroupDMOnly?: boolean;
    devOnly?: boolean;
    cooldown?: number | false;
    needConnection?: boolean;
  };
  execute: (interaction: ExtendedButtonInteraction) => Promise<void> | void;
};

export type SelectMenu = {
  customId: string;
  extras?: {
    permissions?: PermissionResolvable;
    inGuildOnly?: boolean;
    inGroupDMOnly?: boolean;
    devOnly?: boolean;
    cooldown?: number | false;
    needConnection?: boolean;
  };
  execute: (interaction: ExtendedSelectMenuInteraction) => Promise<void> | void;
};

export type ModalSubmit = {
  customId: string;
  extras?: {
    permissions?: PermissionResolvable;
    inGuildOnly?: boolean;
    inGroupDMOnly?: boolean;
    devOnly?: boolean;
    cooldown?: number | false;
    needConnection?: boolean;
  };
  execute: (interaction: ExtendedModalSubmitInteraction) => Promise<void> | void;
};

export type Command = {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandBuilder;
  extras?: {
    permissions?: PermissionResolvable;
    inGuildOnly?: boolean;
    inGroupDMOnly?: boolean;
    devOnly?: boolean;
    cooldown?: number | false;
    needConnection?: boolean;
  };
  autocomplete?(interaction: ExtendedAutocompleteInteraction): Promise<void> | void;
  execute: (interaction: ExtendedCommandInteraction) => Promise<void> | void;
};
