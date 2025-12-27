import type { DMChannel } from 'discord-sb.js';
import { DEFAULT_COOLDOWN_MS } from './constants';

const PIN_CHANNEL_COOLDOWN_MILLISECONDS = DEFAULT_COOLDOWN_MS * 3;
const pinCooldownByChannelId = new Map<string, number>();

export const pinChannel = async (channel: DMChannel) => {
  const currentTimestamp = Date.now();
  if (currentTimestamp < (pinCooldownByChannelId.get(channel.id) ?? 0)) return;

  pinCooldownByChannelId.set(channel.id, currentTimestamp + PIN_CHANNEL_COOLDOWN_MILLISECONDS);

  try {
    const msg = await channel.send('\u200b');
    await msg.markRead();
    await msg.delete();
  } catch {
    
  }
};
