import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { mkdirSync } from 'node:fs';
import { UPLOAD_DIR } from './services/storage.js';
import { adminRoutes } from './routes/admin/index.js';
import { ZodError } from 'zod';
import { env } from './env.js';
import { catalogRoutes } from './routes/catalog.js';
import { orderRoutes } from './routes/orders.js';
import { meRoutes } from './routes/me.js';

export async function buildApp(opts: { logger?: boolean } = {}) {
  const app = Fastify({ logger: opts.logger ?? true, bodyLimit: 256 * 1024, trustProxy: true });

  await app.register(cors, {
    origin: env.corsOrigins.length ? env.corsOrigins : true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-dev-user-id'],
  });

  // Bitta manzildan daqiqasiga 300 tadan ortiq so'rov — himoya
  await app.register(rateLimit, { max: 300, timeWindow: '1 minute' });
  await app.register(multipart);
  mkdirSync(UPLOAD_DIR, { recursive: true });
  await app.register(fastifyStatic, { root: UPLOAD_DIR, prefix: '/uploads/', maxAge: '30d', immutable: true });

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof ZodError) return reply.code(400).send({ error: 'VALIDATION', issues: err.issues });
    app.log.error(err);
    const status = (err as { statusCode?: number }).statusCode ?? 500;
    return reply.code(status).send({ error: status === 500 ? 'INTERNAL' : (err as Error).message });
  });

  app.get('/health', async () => ({ ok: true }));
  await app.register(catalogRoutes, { prefix: '/api' });
  await app.register(orderRoutes, { prefix: '/api' });
  await app.register(meRoutes, { prefix: '/api' });
  await app.register(adminRoutes, { prefix: '/api/admin' });
  return app;
}
