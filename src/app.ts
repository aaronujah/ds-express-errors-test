import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { Errors, errorHandler } from 'ds-express-errors';
import { configureErrorHandling } from './config/errors.js';
import { authRouter } from './routes/auth.js';
import { debugRouter } from './routes/debug.js';
import { tasksRouter } from './routes/tasks.js';

export function createApp(): Express {
  configureErrorHandling();

  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/auth', authRouter);
  app.use('/tasks', tasksRouter);
  app.use('/__debug', debugRouter);

  // Express 5: bare '*' is invalid (path-to-regexp). Omit path or use a named splat.
  app.use((req: Request, _res: Response, next: NextFunction) => {
    next(Errors.NotFound(`Cannot ${req.method} ${req.originalUrl}`));
  });

  app.use(errorHandler);
  return app;
}
