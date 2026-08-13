import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

type RequestTarget = 'body' | 'query' | 'params';

/**
 * Parses a request slice with Zod. On failure, throws ZodError so
 * ds-express-errors can map it via the Zod mapper.
 */
export function validate<T>(schema: ZodType<T>, target: RequestTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.parse(req[target]);
    (req as Request & Record<RequestTarget, unknown>)[target] = parsed;
    next();
  };
}
