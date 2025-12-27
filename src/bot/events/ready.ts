import { ActivityType, Events, type Client as DiscordClient } from 'discord.js';
import { version } from '../../../package.json';
import { manager } from '../../clients/manager';
import { logger } from '../../common/utils';
import { loadCommands, registerCommands } from '../commands/loader';
import { loadBotInteractions } from '../interactions/loader';

export const event = {
  name: Events.ClientReady,
  once: true,
  execute: async (client: DiscordClient<true>) => {
    logger.info(`Main bot ready as ${client.user.tag}`);

    await loadCommands();
    await loadBotInteractions();
    await registerCommands(client);
    await manager.loadAll();

    let currentPresenceIndex = 0;
    setInterval(() => {
      const presenceMessages = [`Now in v${version}`, `Managing ${manager.sessions.size} users`, `New discord era!`];
      client.user?.setPresence({
        activities: [{ name: presenceMessages[currentPresenceIndex]!, type: ActivityType.Custom }],
        status: 'idle',
      });
      currentPresenceIndex = (currentPresenceIndex + 1) % presenceMessages.length;
    }, 5000);
  },
};
