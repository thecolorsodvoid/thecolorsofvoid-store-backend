export interface FileMetadata {
  id: string;
  name: string;
  size: number;
  fileId: string;
  uploadedAt: string;
  messageId: number;
  mimeType?: string;
}

export interface TelegramDocument {
  file_id: string;
  file_unique_id: string;
  file_name: string;
  mime_type?: string;
  file_size: number;
}

export interface TelegramResponse<T = any> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
}

export interface UploadResult {
  success: boolean;
  files?: FileMetadata[];
  error?: string;
}

export class AppError extends Error {
  constructor(
    public override message: string,
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
