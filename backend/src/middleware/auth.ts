[complete contents]
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt.js';
import { ERROR } from '../lib/constants.js';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: ERROR.UNAUTHORIZED, statusCode: 401 });
  }
  try {
    req.user = verifyToken(header.slice(7));
    next();
  } catch {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: ERROR.UNAUTHORIZED, statusCode: 401 });
  }
}