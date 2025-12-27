import { Client, GatewayIntentBits, WebhookClient } from 'discord.js';
import { readdirSync } from 'fs';
import { join } from 'path';
import 'reflect-metadata';
import type { Bot, CustomEvent } from '../../typings/interfaces';
import retrieveEnvironmentVariables from '../env';

export const bot = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.DirectMessages],
}) as Bot;

bot.send = async (userId, message) => {
  const user = await bot.users.fetch(userId);
  return user.send(message);
};

export const webhookClient = new WebhookClient({
  url: retrieveEnvironmentVariables().webhookUrl,
});

export const startBot = async () => {
  const eventsPath = join(__dirname, 'events');
  const events = new Map<string, CustomEvent[]>();

  const loadFile = async (filePath: string) => {
    const importedModule = await import(filePath);
    const EventClass = importedModule.default || importedModule.event;
    if (!EventClass) return;

    let event: CustomEvent;
    if (typeof EventClass === 'function') {
      const instance = new EventClass();
      const metadata = Reflect.getMetadata('event', EventClass);
      if (metadata) {
        event = {
          name: metadata.name,
          once: metadata.once,
          execute: instance.execute.bind(instance),
        };
      } else {
        event = instance;
      }
    } else {
      event = EventClass.event || EventClass;
    }

    if (!event?.name || !event?.execute) return;

    if (!events.has(event.name)) {
      events.set(event.name, []);
    }
    events.get(event.name)!.push(event);
  };

  const walk = async (dir: string) => {
    const files = readdirSync(dir, { withFileTypes: true });
    for (const file of files) {
      if (file.isDirectory()) {
        await walk(join(dir, file.name));
      } else if (file.name.endsWith('.ts') || file.name.endsWith('.js')) {
        await loadFile(join(dir, file.name));
      }
    }
  };

  await walk(eventsPath);

  for (const [eventName, eventHandlers] of events) {
    const isOnce = eventHandlers.every((e) => e.once);

    const wrapper = async (...args: any[]) => {
      for (const handler of eventHandlers) {
        await handler.execute(...args, bot, webhookClient);
      }
    };

    if (isOnce) {
      bot.once(eventName, wrapper);
    } else {
      bot.on(eventName, wrapper);
    }
  }

  await bot.login(retrieveEnvironmentVariables().discordToken);
};
