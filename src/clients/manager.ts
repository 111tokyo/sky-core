import { Client as DiscordSelfbotClient } from 'discord-sb.js';
import { ConnectionStatus } from '../../typings/enums';
import type { Client } from '../../typings/interfaces';
import type { Language } from '../../typings/types';
import { bot } from '../bot';
import { decryptToken, logger } from '../common/utils';
import { createUser, deleteUser, getUser, getUsers } from '../database/repositories/users.repo';
import getEnv from '../env';
import { loadBun } from './bun';
import FirstConnectionEvent from './events/customs/firstConnection';
import { loadClientEvents } from './handler';

export class ClientManager {
  public sessions: Map<string, Client> = new Map();

  async connectUser(
    data: { token: string; id?: string; name?: string } | string
  ): Promise<{ client: Client | false; status: ConnectionStatus }> {
    const client = new DiscordSelfbotClient() as unknown as Client;
    Object.assign(client, {
      bot,
      socket: null,
      connectionStartTime: null,
      keepAliveInterval: null,
      pendingRequests: new Map(),
      loadBun: () => loadBun(client),
    });

    let targetId: string | undefined;
    let targetName: string | undefined;
    let token: string;
    let isNewUser = false;

    if (typeof data === 'string') {
      token = data;
      isNewUser = true;
    } else {
      token = decryptToken(data.token);
      targetId = data.id;
      targetName = data.name;
    }

    try {
      if (isNewUser) {
        client.language = 'en-US';
        client.color = undefined;
        client.afk = { isAfk: false, message: null, messages: [], duration: null };
      } else if (targetId) {
        const userData = await getUser(targetId);
        if (userData) {
          client.language = userData.language || 'en-US';
          client.color = userData.color ?? undefined;
          client.afk = userData.afk;
        }
      }

      await loadClientEvents(client);
      await client.login(token);

      if (isNewUser) {
        targetId = client.user!.id;
        targetName = client.user!.username;
        client.language = (client.settings.locale?.replace('fr', 'fr-FR') as Language) || 'en-US';
      }

      if (targetId && this.sessions.has(targetId)) return { client: false, status: ConnectionStatus.AlreadyConnected };

      if (isNewUser && targetId && targetName) {
        await createUser({ id: targetId, name: targetName, language: client.language, token });
        await new FirstConnectionEvent().execute(client);
      }

      if (targetId) {
        this.sessions.set(targetId, client);
        logger.info(`${targetName} (${targetId}) connected.`);
        return { client, status: ConnectionStatus.Success };
      }

      return { client: false, status: ConnectionStatus.Error };
    } catch (error: any) {
      if (error.message === 'An invalid token was provided.') {
        if (!isNewUser && targetId) {
          await deleteUser(targetId);
          logger.warn(`${targetName} (${targetId}) disconnected (invalid token).`);
        }
        return { client: false, status: ConnectionStatus.InvalidToken };
      }
      return { client: false, status: ConnectionStatus.Error };
    }
  }

  async disconnectUser(userId: string) {
    const client = this.sessions.get(userId);
    if (!client) return false;
    client.unInstallUserApp(getEnv().discordId);
    client.destroy();
    this.sessions.delete(userId);
    await deleteUser(userId);
    return true;
  }

  async loadAll() {
    await Promise.all((await getUsers()).map((user) => this.connectUser(user)));
  }

  getClient(id: string) {
    return this.sessions.get(id);
  }
}

export const manager = new ClientManager();
