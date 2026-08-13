import { setConfig } from 'ds-express-errors';
import * as z from 'zod';

let configured = false;

/**
 * Library configuration for this test app.
 * Uses Zod strict class checks via errorClasses and enables only the mappers we exercise.
 *
 * Note: ds-express-errors throws if setConfig is called more than once
 * (`ConfigAlreadySet`). Guard so createApp() is safe to call repeatedly in tests.
 */
export function configureErrorHandling(): void {
  if (configured) return;
  setConfig({
    errorClasses: {
      Zod: z,
    },
    needMappers: ['zod', 'mongoose', 'jwt'],
    devEnvironments: ['development', 'dev', 'test'],
  });
  configured = true;
}
