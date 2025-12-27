import { serve } from 'bun';
import { initializeApiServer } from './api/server';
import { startBot } from './bot';

await startBot();

const apiConfiguration = initializeApiServer(3000);
serve(apiConfiguration);
