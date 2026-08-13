import http from 'node:http';
import { gracefulHttpClose, initGlobalHandlers, logInfo } from 'ds-express-errors';
import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';

async function main(): Promise<void> {
  await connectDb();

  const app = createApp();
  const server = http.createServer(app);

  initGlobalHandlers({
    closeServer: gracefulHttpClose(server),
    onShutdown: async (signal) => {
      logInfo(`Shutting down after ${String(signal)}; disconnecting MongoDB`);
      await disconnectDb();
    },
    onCrash: async () => {
      await disconnectDb();
    },
    maxTimeout: 10_000,
  });

  server.listen(env.port, () => {
    logInfo(`Task API listening on http://127.0.0.1:${env.port} (${env.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
