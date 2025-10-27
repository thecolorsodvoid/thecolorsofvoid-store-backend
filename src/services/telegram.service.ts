import { CONSTANTS } from '../config/constants';
import { AppError, type TelegramResponse } from '../types';

export class TelegramService {
  private botToken: string;
  private chatId: string;
  private baseUrl: string;

  constructor(botToken: string, chatId: string) {
    this.botToken = botToken;
    this.chatId = chatId;
    this.baseUrl = `${CONSTANTS.TELEGRAM_API_BASE}/bot${this.botToken}`;
  }

  async uploadDocument(file: Blob, filename: string): Promise<TelegramResponse> {
    const formData = new FormData();
    formData.append('chat_id', this.chatId);
    formData.append('document', file, filename);

    const response = await fetch(`${this.baseUrl}/sendDocument`, {
      method: 'POST',
      body: formData,
    });

    const result = (await response.json()) as TelegramResponse;
    
    if (!result.ok) {
      throw new AppError(`Telegram upload failed: ${result.description}`, 500);
    }

    return result;
  }

  async getFile(fileId: string): Promise<TelegramResponse> {
    const response = await fetch(`${this.baseUrl}/getFile?file_id=${fileId}`);
    const result = (await response.json()) as TelegramResponse;

    if (!result.ok) {
      throw new AppError('File not found on Telegram', 404);
    }

    return result;
  }

  async downloadFile(fileId: string): Promise<ArrayBuffer> {
    const fileInfo = await this.getFile(fileId);
    
    if (!fileInfo.result?.file_path) {
      throw new AppError('File path not found in Telegram response', 500);
    }
    
    const filePath = fileInfo.result.file_path as string;
    const fileUrl = `${CONSTANTS.TELEGRAM_FILE_BASE}/bot${this.botToken}/${filePath}`;

    const response = await fetch(fileUrl);
    
    if (!response.ok) {
      throw new AppError('Failed to download file from Telegram', 500);
    }

    return response.arrayBuffer();
  }

  async getChannelUpdates(): Promise<TelegramResponse> {
    const response = await fetch(
      `${this.baseUrl}/getUpdates?allowed_updates=["channel_post"]&limit=100`
    );
    
    return (await response.json()) as TelegramResponse;
  }
}
