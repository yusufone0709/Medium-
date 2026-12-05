// Vercel uchun kirish nuqtasi: barcha so'rovlar (API, rasmlar, Telegram webhook) shu yerdan o'tadi.
// Server "uxlamaydi" — har bir so'rovda funksiya o'zi ishga tushadi.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app.js';
import { createAppBot } from './bot/index.js';

let ready: Promise<FastifyInstance> | undefined;

async function init() {
  const bot = await createAppBot().catch((e) => {
    console.error('[bot] ishga tushmadi:', e?.description ?? e);
    return null;
  });
  const app = await buildApp({ bot, logger: false });
  await app.ready();
  return app;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  ready ??= init().catch((e) => {
    ready = undefined; // keyingi so'rovda qayta urinadi
    throw e;
  });
  const app = await ready;
  app.server.emit('request', req, res);
}
