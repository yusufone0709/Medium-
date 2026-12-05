import type { FastifyInstance } from 'fastify';
import { requireAdmin } from '../../auth.js';
import { adminCatalogRoutes } from './catalog.js';
import { adminOrderRoutes } from './orders.js';

export async function adminRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAdmin);
  await app.register(adminOrderRoutes);
  await app.register(adminCatalogRoutes);
}
