import { Hono } from 'hono';
import { logger } from '../common/utils';
import { requestLoggerMiddleware } from './middlewares';
import healthRouter from './routes/health';
import userStatisticsRouter from './routes/userStats';

const application = new Hono();

application.use('*', requestLoggerMiddleware);

application.route('/health', healthRouter);
application.route('/users_nb', userStatisticsRouter);

export const initializeApiServer = (serverPort: number = 3000) => {
  logger.info(`API starting on port ${serverPort}`);
  return {
    port: serverPort,
    fetch: application.fetch,
  };
};

export default application;
