import { Router } from 'express';
import { asyncHandler } from 'ds-express-errors';

/**
 * Controlled route used only to exercise unmapped / unexpected errors.
 * Not part of the product API surface.
 */
export const debugRouter = Router();

debugRouter.get(
  '/boom',
  asyncHandler(async () => {
    throw new Error('Intentional unexpected failure for library testing');
  }),
);

debugRouter.get('/sync-boom', (_req, _res) => {
  throw new TypeError('Intentional sync TypeError for library testing');
});
