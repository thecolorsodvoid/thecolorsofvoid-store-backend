export const CONSTANTS = {
  API_VERSION: 'v1',
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_FILE_TYPES: ['*'], // Allow all types
  TELEGRAM_API_BASE: 'https://api.telegram.org',
  TELEGRAM_FILE_BASE: 'https://api.telegram.org/file',
} as const;
