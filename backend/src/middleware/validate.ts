[complete contents]
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { ERROR } from '../lib/constants.js';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: ERROR.VALIDATION_FAILED,
        details: result.error.flatten().fieldErrors,
        statusCode: 400,
      });
    }
    req.body = result.data;
    next();
  };
}