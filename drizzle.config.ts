import { defineConfig } from 'drizzle-kit';
import retrieveEnvironmentVariables from './src/env';

export default defineConfig({
  out: './drizzle',
  schema: './src/database/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: retrieveEnvironmentVariables().databaseUrl,
  },
});
