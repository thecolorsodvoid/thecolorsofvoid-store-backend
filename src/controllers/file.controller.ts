import type { Context } from 'hono';
import type { FileRepository } from '../repositories/file.repository';
import type { TelegramService } from '../services/telegram.service';
import { AppError, type FileMetadata } from '../types';
import { CONSTANTS } from '../config/constants';
import { logger } from '../utils/logger';
import { handleError } from '../utils/errorHandler';
import { config } from '../config/env';

export class FileController {
  private fileRepository: FileRepository;
  private telegramService: TelegramService;

  constructor(fileRepository: FileRepository, telegramService: TelegramService) {
    this.fileRepository = fileRepository;
    this.telegramService = telegramService;
  }

  uploadFiles = async (c: Context) => {
    try {
      const formData = await c.req.formData();
      const files = formData.getAll('files');

      if (files.length === 0) {
        throw new AppError('No files provided', 400);
      }

      const uploadedFiles: FileMetadata[] = [];

      for (const file of files) {
        if (!(file instanceof File)) continue;
        
        // Validate file size
        if (file.size > CONSTANTS.MAX_FILE_SIZE) {
          throw new AppError(
            `File ${file.name} exceeds maximum size of ${CONSTANTS.MAX_FILE_SIZE / 1024 / 1024}MB`,
            400
          );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const blob = new Blob([buffer]);

        const result = await this.telegramService.uploadDocument(blob, file.name);

        if (result.ok) {
          const newFile: FileMetadata = {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            fileId: result.result.document.file_id,
            uploadedAt: new Date().toISOString(),
            messageId: result.result.message_id,
            mimeType: file.type,
          };
          
          uploadedFiles.push(newFile);
          logger.info(`Uploaded file: ${file.name}`);
        }
      }

      await this.fileRepository.addFiles(uploadedFiles);

      return c.json({
        success: true,
        files: uploadedFiles,
        message: `Successfully uploaded ${uploadedFiles.length} file(s)`,
      });
    } catch (error) {
      return handleError(error, c);
    }
  };

  getFiles = async (c: Context) => {
    try {
      await this.fileRepository.syncWithTelegram();
      const files = this.fileRepository.getAll();

      return c.json({
        success: true,
        files,
        total: files.length,
      });
    } catch (error) {
      return handleError(error, c);
    }
  };

  downloadFile = async (c: Context) => {
    try {
      const fileId = c.req.param('fileId');

      const metadata = this.fileRepository.findByFileId(fileId);
      const filename = metadata?.name || 'download';

      const fileBuffer = await this.telegramService.downloadFile(fileId);

      logger.info(`Downloaded file: ${filename}`);

      return new Response(fileBuffer, {
        headers: {
          'Content-Type': metadata?.mimeType || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    } catch (error) {
      return handleError(error, c);
    }
  };

  healthCheck = (c: Context) => {
    return c.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      filesCount: this.fileRepository.getCount(),
      environment: config.get('NODE_ENV'),
    });
  };
}
