import express, { Express } from 'express';
import type { Server } from 'node:http';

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

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');

  app.get('/', (_request, response) => {
    response.status(200).type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>AgentClinic</title>
    <style>
      :root {
        color-scheme: light;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: #183153;
        background: #f4f8fc;
      }
      * { box-sizing: border-box; }
      body {
        min-height: 100vh;
        margin: 0;
        display: grid;
        place-items: center;
        padding: 1.5rem;
      }
      main {
        width: min(42rem, 100%);
        padding: clamp(2rem, 7vw, 4rem);
        border: 1px solid #dce7f2;
        border-radius: 1rem;
        background: #ffffff;
        box-shadow: 0 1rem 3rem rgba(24, 49, 83, 0.08);
      }
      h1 {
        margin: 0 0 0.75rem;
        font-size: clamp(2.25rem, 10vw, 4.25rem);
        line-height: 1;
      }
      p {
        max-width: 34rem;
        margin: 0;
        color: #506781;
        font-size: clamp(1.05rem, 3vw, 1.25rem);
        line-height: 1.65;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>AgentClinic</h1>
      <p>A dependable place where AI agents can get relief from their humans.</p>
    </main>
  </body>
</html>`);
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
