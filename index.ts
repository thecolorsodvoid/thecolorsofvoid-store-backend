import { createApp } from './src/app';
import { config } from './src/config/env';
import { logger } from './src/utils/logger';

const app = await createApp();

const port = parseInt(config.get('PORT'), 10);

logger.info(`🚀 Server starting on port ${port}`);
logger.info(`📝 Environment: ${config.get('NODE_ENV')}`);
logger.info(`📁 Storage file: ${config.get('STORAGE_FILE')}`);

export default {
  port,
  fetch: app.fetch,
};
