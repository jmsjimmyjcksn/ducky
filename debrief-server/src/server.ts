import { timingSafeEqual } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

import { createCallerFromEnv, type ModelCaller } from './model.ts';
import { readExtractRequest } from './validate.ts';

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const MAX_TRACKED_CLIENTS = 2_000;
const hits = new Map<string, { count: number; resetAt: number }>();

function clientKey(req: IncomingMessage): string {
  return req.socket.remoteAddress ?? 'unknown';
}

function pruneHits(now: number) {
  if (hits.size < MAX_TRACKED_CLIENTS) {
    return;
  }
  for (const [key, value] of hits) {
    if (value.resetAt <= now) {
      hits.delete(key);
    }
  }
  if (hits.size >= MAX_TRACKED_CLIENTS) {
    const oldest = hits.keys().next().value;
    if (oldest) {
      hits.delete(oldest);
    }
  }
}

function allow(req: IncomingMessage): boolean {
  const key = clientKey(req);
  const now = Date.now();
  pruneHits(now);
  const current = hits.get(key);
  if (!current || current.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_PER_WINDOW) {
    return false;
  }
  current.count += 1;
  return true;
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function pathOf(req: IncomingMessage): string {
  return (req.url ?? '/').split('?')[0] ?? '/';
}

function modelConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim());
}

function secretsMatch(header: string, secret: string): boolean {
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  if (actual.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(actual, expected);
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > 16_384) {
      throw new Error('too_big');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export function createDebriefServer(callModel: ModelCaller, sharedSecret?: string) {
  return createServer((req, res) => {
    void (async () => {
      try {
      const path = pathOf(req);
      if (req.method === 'GET' && (path === '/health' || path === '/')) {
        send(res, 200, { ok: true, modelConfigured: modelConfigured() });
        return;
      }
      if (req.method !== 'POST' || path !== '/v1/debrief/extract') {
        send(res, 404, { error: 'not_found' });
        return;
      }
      const secret = (sharedSecret ?? process.env.DEBRIEF_SHARED_SECRET ?? '').trim();
      if (!secret) {
        send(res, 503, { error: 'secret_unconfigured' });
        return;
      }
      if (!secretsMatch(req.headers.authorization ?? '', secret)) {
        send(res, 401, { error: 'unauthorized' });
        return;
      }
      if (!allow(req)) {
        send(res, 429, { error: 'rate_limited' });
        return;
      }
      try {
        const raw = await readBody(req);
        const parsed = readExtractRequest(JSON.parse(raw) as unknown);
        if (!parsed) {
          send(res, 400, { error: 'invalid_request' });
          return;
        }
        const result = await callModel(parsed);
        send(res, 200, result);
      } catch (error) {
        const message = error instanceof Error ? error.message : '';
        send(res, message === 'missing_api_key' ? 503 : 502, {
          error: message === 'missing_api_key' ? 'model_unconfigured' : 'extract_failed',
        });
      }
      } catch {
        if (!res.headersSent) {
          send(res, 500, { error: 'extract_failed' });
        }
      }
    })();
  });
}

async function callFromEnv(request: Parameters<ModelCaller>[0]) {
  return createCallerFromEnv()(request);
}

const server = createDebriefServer(callFromEnv);
export default server;

const entry = process.argv[1] ?? '';
const isMain = entry.endsWith('server.ts') || entry.endsWith('server.js');
if (isMain) {
  const port = Number(process.env.PORT ?? 8787);
  server.listen(port, '0.0.0.0', () => {
    console.log(`debrief extract listening on ${port}`);
  });
}
