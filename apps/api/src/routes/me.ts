import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireUser } from '../auth.js';
import { prisma } from '../db.js';

export async function meRoutes(app: FastifyInstance) {
  app.get('/me', { preHandler: requireUser }, async (req) => {
    const u = req.user!;
    return { id: u.id, firstName: u.firstName, lastName: u.lastName, phone: u.phone, lang: u.lang, isAdmin: u.role === 'ADMIN' };
  });

  app.patch('/me', { preHandler: requireUser }, async (req) => {
    const body = z.object({ lang: z.enum(['uz', 'ru']).optional() }).parse(req.body);
    await prisma.user.update({ where: { id: req.user!.id }, data: body });
    return { ok: true };
  });

  app.get('/me/favorites', { preHandler: requireUser }, async (req) => {
    const favs = await prisma.favorite.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' } });
    return favs.map((f) => f.productId);
  });

  app.put<{ Params: { productId: string } }>('/me/favorites/:productId', { preHandler: requireUser }, async (req, reply) => {
    const exists = await prisma.product.count({ where: { id: req.params.productId } });
    if (!exists) return reply.code(404).send({ error: 'NOT_FOUND' });
    await prisma.favorite.upsert({
      where: { userId_productId: { userId: req.user!.id, productId: req.params.productId } },
      create: { userId: req.user!.id, productId: req.params.productId },
      update: {},
    });
    return { ok: true };
  });

  app.delete<{ Params: { productId: string } }>('/me/favorites/:productId', { preHandler: requireUser }, async (req) => {
    await prisma.favorite.deleteMany({ where: { userId: req.user!.id, productId: req.params.productId } });
    return { ok: true };
  });
}
