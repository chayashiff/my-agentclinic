import express, { Express } from 'express';
import path from 'node:path';
import type { Server } from 'node:http';

import { renderFooter } from './components/footer';
import { renderHeader } from './components/header';
import { renderMain } from './components/main';

export interface AppConfig {
  host: string;
  port: number;
  nodeEnv: string;
}

export function validateConfig(
  env: NodeJS.ProcessEnv = process.env,
): AppConfig {
  const host = env.HOST?.trim() || '127.0.0.1';
  const portText = env.PORT?.trim();
  const port = portText ? Number(portText) : 3000;

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return {
    host,
    port,
    nodeEnv: env.NODE_ENV?.trim() || 'development',
  };
}

function renderLayout(content: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f4f8fc">
    <title>AgentClinic</title>
    <link rel="stylesheet" href="/styles.css">
  </head>
  <body>
    <div class="page-shell">
      ${renderHeader()}
      ${content}
      ${renderFooter()}
    </div>
  </body>
</html>`;
}

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/', (_request, response) => {
    response.status(200).type('html').send(renderLayout(renderMain()));
  });

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  return app;
}

export function startServer(
  env: NodeJS.ProcessEnv = process.env,
): Promise<{ server: Server; config: AppConfig }> {
  const config = validateConfig(env);
  const app = createApp();

  return new Promise((resolve, reject) => {
    const server = app.listen(config.port, config.host, (error?: Error) => {
      if (error) {
        reject(error);
        return;
      }

      console.log(
        `AgentClinic listening at http://${config.host}:${config.port} (${config.nodeEnv})`,
      );
      resolve({ server, config });
    });

    server.once('error', reject);
  });
}

if (require.main === module) {
  startServer().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to start AgentClinic: ${message}`);
    process.exitCode = 1;
  });
}
