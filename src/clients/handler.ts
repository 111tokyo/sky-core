import { readdirSync } from 'fs';
import { join } from 'path';
import 'reflect-metadata';
import type { Client, CustomEvent } from '../../typings/interfaces';
import { getUser } from '../database/repositories/users.repo';

export const loadClientEvents = async (client: Client) => {
  const events = new Map<string, CustomEvent[]>();

  const loadEventFile = async (filePath: string) => {
    const importedModule = await import(filePath);
    const EventClass = importedModule.default;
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
    if (!events.has(event.name)) events.set(event.name, []);
    events.get(event.name)!.push(event);
  };

  const walkDirectory = async (directoryPath: string) => {
    for (const file of readdirSync(directoryPath, { withFileTypes: true })) {
      if (file.isDirectory()) await walkDirectory(join(directoryPath, file.name));
      else if (file.name.endsWith('.ts') || file.name.endsWith('.js'))
        await loadEventFile(join(directoryPath, file.name));
    }
  };

  await walkDirectory(join(__dirname, 'events'));

  for (const [eventName, eventHandlers] of events) {
    const isOnce = eventHandlers.every((e) => e.once);
    const eventWrapper = async (...args: any[]) => {
      if (client.user) {
        const userData = await getUser(client.user.id);
        if (userData) {
          client.afk = { ...userData.afk, messages: client.afk?.messages || [] };
          client.language = userData.language;
          client.color = userData.color ?? undefined;
        }
      }
      for (const handler of eventHandlers) await handler.execute(...args, client);
    };
    client[isOnce ? 'once' : 'on'](eventName, eventWrapper);
  }
};
