import type { Context } from 'hono';
import { logger } from './logger';
import { AppError } from '../types';

export function handleError(error: unknown, c: Context) {
  if (error instanceof AppError) {
    return c.json(
      {
        success: false,
        status: error.statusCode,
        error: error.message,
      },
    );
  }

  logger.error('Unexpected error:', error);
  
  return c.json(
    {
      success: false,
      error: 'Internal server error',
    },
    500
  );
}
