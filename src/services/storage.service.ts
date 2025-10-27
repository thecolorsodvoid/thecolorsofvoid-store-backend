import { mkdir } from 'fs/promises';
import { dirname } from 'path';
import { logger } from '../utils/logger';
import { AppError, type FileMetadata } from '../types';

export class StorageService {
  private storageFile: string;

  constructor(storageFile: string) {
    this.storageFile = storageFile;
  }

  async ensureDirectory(): Promise<void> {
    try {
      await mkdir(dirname(this.storageFile), { recursive: true });
    } catch (error) {
      logger.error('Failed to create storage directory', error);
    }
  }

  async load(): Promise<FileMetadata[]> {
    try {
      await this.ensureDirectory();
      const file = Bun.file(this.storageFile);
      
      if (await file.exists()) {
        const data = await file.json();
        logger.info(`Loaded ${data.length} files from storage`);
        return data;
      }
      
      logger.info('No storage file found, starting fresh');
      return [];
    } catch (error) {
      logger.error('Error loading files from storage', error);
      return [];
    }
  }

  async save(files: FileMetadata[]): Promise<void> {
    try {
      await this.ensureDirectory();
      await Bun.write(this.storageFile, JSON.stringify(files, null, 2));
      logger.info(`Saved ${files.length} files to storage`);
    } catch (error) {
      logger.error('Error saving files to storage', error);
      throw new AppError('Failed to save files', 500);
    }
  }
}
