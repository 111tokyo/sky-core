import { Hono } from 'hono';
import { bot } from '../../bot';

const healthRouter = new Hono();

healthRouter.get('/', (context) => {
  return context.json({
    status: 'ok',
    uptime: process.uptime(),
    wsPing: bot.ws.ping,
  });
});

export default healthRouter;
