import { Hono } from 'hono';
import type { FileController } from '../controllers/file.controller';

export function createFileRoutes(fileController: FileController): Hono {
  const routes = new Hono();

  routes.post('/upload', fileController.uploadFiles);
  routes.get('/files', fileController.getFiles);
  routes.get('/download/:fileId', fileController.downloadFile);

  return routes;
}
