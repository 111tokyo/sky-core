import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import retrieveEnvironmentVariables from '../env';
import { GlobalCache } from './cache';

export const client = postgres(retrieveEnvironmentVariables().databaseUrl, {
  prepare: false,
});
export const db = drizzle(client, {
  cache: new GlobalCache(),
});

export default db;
