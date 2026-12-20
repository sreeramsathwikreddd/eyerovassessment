import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthRequest extends Request { operator?: { id: string; email: string } }

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    res.status(401).json({ error: { code: 'unauthorized', message: 'Sign in to continue.' } });
    return;
  }
  try {
    const claims = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    if (typeof claims.sub !== 'string' || typeof claims.email !== 'string') throw new Error('Invalid claims');
    req.operator = { id: claims.sub, email: claims.email };
    next();
  } catch {
    res.status(401).json({ error: { code: 'unauthorized', message: 'Session is invalid or expired.' } });
  }
}
