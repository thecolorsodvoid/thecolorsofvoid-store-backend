import { Hono } from 'hono';
import { createFileRoutes } from './routes/file.routes';
import { corsMiddleware } from './middlewares/cors.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import { FileController } from './controllers/file.controller';
import { FileRepository } from './repositories/file.repository';
import { StorageService } from './services/storage.service';
import { config } from './config/env';
import { TelegramService } from './services/telegram.service';
import { logger } from './utils/logger';

export async function createApp() {
  const app = new Hono();

  // Initialize services
  const telegramService = new TelegramService(
    config.get('TELEGRAM_BOT_TOKEN'),
    config.get('TELEGRAM_CHAT_ID')
  );

  const storageService = new StorageService(config.get('STORAGE_FILE'));
  
  const fileRepository = new FileRepository(storageService, telegramService);
  await fileRepository.initialize();

  const fileController = new FileController(fileRepository, telegramService);

  // Middlewares
  app.use('*', corsMiddleware);
  app.use('*', errorMiddleware);

  // Routes
  app.get('/health', fileController.healthCheck);
  app.route('/api', createFileRoutes(fileController));

  logger.info('Application initialized successfully');

  return app;
}
