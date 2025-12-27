import type { Client as DiscordSelfbotClient } from 'discord-sb.js';
import type {
  ClientEvents,
  Client as DiscordClient,
  Message as DiscordMessage,
  MessageCreateOptions,
} from 'discord.js';
import type { Afk, Language } from './types';

export interface Bot extends DiscordClient<true> {
  send: (userId: string, message: MessageCreateOptions) => Promise<DiscordMessage<boolean>>;
}

export interface Client extends DiscordSelfbotClient<true> {
  language: Language;
  afk: Afk;
  color: number | undefined;
  bot: Bot;
  socket: any;
  connectionStartTime: number | null;
  keepAliveInterval: any | null;
  pendingRequests: Map<any, any>;
  loadBun: () => void;
}

export interface CustomEvent {
  name: keyof ClientEvents | string;
  once?: boolean;
  execute: (...args: any[]) => any;
}
