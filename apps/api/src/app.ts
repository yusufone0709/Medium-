import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import { loadImage } from './services/storage.js';
import { adminRoutes } from './routes/admin/index.js';
import { ZodError } from 'zod';
import { webhookCallback, type Bot } from 'grammy';
import { WEBHOOK_PATH, webhookSecret } from './bot/index.js';
import { env } from './env.js';
import { catalogRoutes } from './routes/catalog.js';
import { orderRoutes } from './routes/orders.js';
import { meRoutes } from './routes/me.js';

export async function buildApp(opts: { logger?: boolean; bot?: Bot | null } = {}) {
  const app = Fastify({ logger: opts.logger ?? true, bodyLimit: 256 * 1024, trustProxy: true });

  await app.register(cors, {
    origin: env.corsOrigins.length ? env.corsOrigins : true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-dev-user-id'],
  });

  // Bitta manzildan daqiqasiga 300 tadan ortiq so'rov — himoya
  await app.register(rateLimit, { max: 300, timeWindow: '1 minute' });
  await app.register(multipart);

  // Yuklangan rasmlar (bazadan). Rasm o'zgarmaydi — brauzer uzoq saqlashi mumkin.
  app.get<{ Params: { file: string } }>('/uploads/:file', { config: { rateLimit: false } }, async (req, reply) => {
    const image = await loadImage(req.params.file);
    if (!image) return reply.code(404).send({ error: 'NOT_FOUND' });
    return reply.header('Content-Type', image.mime).header('Cache-Control', 'public, max-age=31536000, immutable').send(Buffer.from(image.data));
  });

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof ZodError) return reply.code(400).send({ error: 'VALIDATION', issues: err.issues });
    app.log.error(err);
    const status = (err as { statusCode?: number }).statusCode ?? 500;
    return reply.code(status).send({ error: status === 500 ? 'INTERNAL' : (err as Error).message });
  });

  app.get('/health', { config: { rateLimit: false } }, async () => ({ ok: true }));

  // Telegram webhook (faqat bot sozlangan bo'lsa)
  if (opts.bot) {
    const handle = webhookCallback(opts.bot, 'fastify', { secretToken: webhookSecret(env.botToken) });
    app.post(WEBHOOK_PATH, { config: { rateLimit: false } }, handle);
  }
  await app.register(catalogRoutes, { prefix: '/api' });
  await app.register(orderRoutes, { prefix: '/api' });
  await app.register(meRoutes, { prefix: '/api' });
  await app.register(adminRoutes, { prefix: '/api/admin' });
  return app;
}
