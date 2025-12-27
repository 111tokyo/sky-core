import type { Client } from '../../../../typings/interfaces';

export default class FirstConnectionEvent {
  name = 'firstConnection';
  once = false;

  async execute(_client: Client) {}
}
