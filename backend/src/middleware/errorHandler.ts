[complete contents]
import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  console.error('[Error]', err);
  const status = (err as { status?: number }).status ?? 500;
  const message = (err as { message?: string }).message ?? 'An unexpected error occurred';
  res.status(status).json({ error: 'INTERNAL_ERROR', message, statusCode: status });
}