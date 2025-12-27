import { z } from 'zod';
import { logger } from './common/utils';

const retrieveEnvironmentVariables = () => {
  const schema = z.object({
    DISCORD_TOKEN: z.string(),
    DISCORD_ID: z.string(),
    GUILD_ID: z.string(),
    WEBHOOK_URL: z
      .string()
      .url()
      .regex(/^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/[0-9]+\/[A-Za-z0-9_-]+(\/.*)?$/),
    DATABASE_URL: z.string().url(),
    ENCRYPTION_KEY: z.string(),
  });

  const result = schema.safeParse(process.env);

  if (!result.success) {
    logger.error('Invalid environment variables', result.error.format());
    process.exit(1);
  }

  return {
    discordToken: result.data.DISCORD_TOKEN,
    discordId: result.data.DISCORD_ID,
    guildId: result.data.GUILD_ID,
    webhookUrl: result.data.WEBHOOK_URL,
    databaseUrl: result.data.DATABASE_URL,
    encryptionKey: result.data.ENCRYPTION_KEY,
  };
};

export default retrieveEnvironmentVariables;
