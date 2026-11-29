import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createServer } from 'node:http';
import test from 'node:test';

import { createApp, startServer, validateConfig } from '../index';

async function withServer(
  run: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  const address = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test('root route renders the AgentClinic identity and purpose', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/`);
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /html/);
    assert.match(body, /AgentClinic/);
    assert.match(body, /AI agents/);
  });
});

test('health route reports an ok status', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
  });
});

test('startup configuration uses defaults and validates PORT', () => {
  assert.deepEqual(validateConfig({}), {
    host: '127.0.0.1',
    port: 3000,
    nodeEnv: 'development',
  });
  assert.throws(
    () => validateConfig({ PORT: 'not-a-port' }),
    /PORT must be an integer/,
  );
  assert.throws(
    () => validateConfig({ PORT: '65536' }),
    /PORT must be an integer/,
  );
});

test('startServer rejects when the port is already in use', async () => {
  const occupied = createServer();
  await new Promise<void>((resolve, reject) => {
    occupied.once('listening', resolve);
    occupied.once('error', reject);
    occupied.listen(0, '127.0.0.1');
  });

  const address = occupied.address() as AddressInfo;
  try {
    await assert.rejects(
      startServer({ HOST: '127.0.0.1', PORT: String(address.port) }),
      (error: unknown) =>
        error instanceof Error &&
        'code' in error &&
        error.code === 'EADDRINUSE',
    );
  } finally {
    await new Promise<void>((resolve, reject) => {
      occupied.close((error) => error ? reject(error) : resolve());
    });
  }
});
