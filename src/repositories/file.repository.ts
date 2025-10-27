import { config } from "../config/env";
import type { StorageService } from "../services/storage.service";
import type { TelegramService } from "../services/telegram.service";
import type { FileMetadata } from "../types";
import { logger } from "../utils/logger";

export class FileRepository {
  private files: FileMetadata[] = [];
  private storageService: StorageService;
  private telegramService: TelegramService;

  constructor(storageService: StorageService, telegramService: TelegramService) {
    this.storageService = storageService;
    this.telegramService = telegramService;
  }

  async initialize(): Promise<void> {
    this.files = await this.storageService.load();
    await this.syncWithTelegram();
  }

  async syncWithTelegram(): Promise<void> {
    try {
      const updates = await this.telegramService.getChannelUpdates();
      
      if (!updates.ok || !updates.result) {
        return;
      }

      let newFilesCount = 0;
      const chatIdStr = config.get('TELEGRAM_CHAT_ID');

      for (const update of updates.result) {
        const post = update.channel_post;
        
        if (post?.document && 
            (post.chat.id.toString() === chatIdStr || 
             post.chat.username === chatIdStr.replace('@', ''))) {
          
          const doc = post.document;
          
          if (!this.files.find(f => f.fileId === doc.file_id)) {
            this.files.push({
              id: crypto.randomUUID(),
              name: doc.file_name || 'unknown',
              size: doc.file_size || 0,
              fileId: doc.file_id,
              uploadedAt: new Date(post.date * 1000).toISOString(),
              messageId: post.message_id,
              mimeType: doc.mime_type,
            });
            newFilesCount++;
          }
        }
      }

      if (newFilesCount > 0) {
        await this.storageService.save(this.files);
        logger.info(`Synced ${newFilesCount} new files from Telegram`);
      }
    } catch (error) {
      logger.error('Failed to sync with Telegram', error);
    }
  }

  async addFile(file: FileMetadata): Promise<void> {
    this.files.push(file);
    await this.storageService.save(this.files);
  }

  async addFiles(files: FileMetadata[]): Promise<void> {
    this.files.push(...files);
    await this.storageService.save(this.files);
  }

  getAll(): FileMetadata[] {
    return [...this.files].sort((a, b) => 
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  findByFileId(fileId: string): FileMetadata | undefined {
    return this.files.find(f => f.fileId === fileId);
  }

  getCount(): number {
    return this.files.length;
  }
}
