import app from './app';
import { env } from './config/env';

const server = app.listen(env.port, () => {
  console.log(`TransitCore backend listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

const shutdown = (signal: string): void => {
  console.log(`Received ${signal}. Shutting down TransitCore backend...`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
