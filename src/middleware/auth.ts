import type { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Errors, asyncHandler } from 'ds-express-errors';
import { env } from '../config/env.js';
import type { Request } from 'express';

export interface AuthPayload {
  sub: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export function signAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

/**
 * Verifies Bearer JWT. Relies on jsonwebtoken throwing JsonWebTokenError /
 * TokenExpiredError so ds-express-errors can map them to 401.
 */
export const requireAuth = asyncHandler(
  async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return next(Errors.Unauthorized('Missing or invalid Authorization header'));
    }

    const token = header.slice('Bearer '.length).trim();
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    req.user = { sub: decoded.sub, email: decoded.email };
    next();
  },
);
