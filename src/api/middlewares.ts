import type { Context, Next } from 'hono';
import { logger } from '../common/utils';

export const requestLoggerMiddleware = async (context: Context, next: Next) => {
  const startTime = Date.now();
  await next();

  const durationMilliseconds = Date.now() - startTime;
  logger.info(`${context.req.method} ${context.req.path} - ${context.res.status} - ${durationMilliseconds}ms`);
};
