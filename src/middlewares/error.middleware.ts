import type { Context, Next } from 'hono';
import { handleError } from '../utils/errorHandler';

export async function errorMiddleware(c: Context, next: Next) {
  try {
    await next();
  } catch (error) {
    return handleError(error, c);
  }
}
