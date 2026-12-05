import type { FastifyInstance } from 'fastify';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../db.js';
import * as S from '../serialize.js';

const flag = z.preprocess((v) => v === 'true' || v === '1', z.boolean());

const listQuery = z.object({
  categoryId: z.string().optional(),
  search: z.string().max(100).optional(),
  sort: z.enum(['new', 'cheap', 'expensive']).default('new'),
  sale: flag.optional(),
  isNew: flag.optional(),
  ids: z.string().optional(), // vergul bilan: sevimlilar va savatcha uchun
});

export async function catalogRoutes(app: FastifyInstance) {
  app.get('/categories', async () => {
    const list = await prisma.category.findMany({ where: { isActive: true }, orderBy: { sort: 'asc' } });
    return list.map(S.category);
  });

  app.get('/banners', async () => {
    const list = await prisma.banner.findMany({ where: { isActive: true }, orderBy: { sort: 'asc' } });
    return list.map(S.banner);
  });

  app.get('/products', async (req) => {
    const q = listQuery.parse(req.query);
    const where: Prisma.ProductWhereInput = { isActive: true };
    if (q.categoryId) where.categoryId = q.categoryId;
    if (q.sale) where.oldPrice = { not: null };
    if (q.isNew) where.isNew = true;
    if (q.ids) where.id = { in: q.ids.split(',').slice(0, 100) };
    if (q.search?.trim()) {
      const s = q.search.trim();
      where.OR = [{ nameUz: { contains: s, mode: 'insensitive' } }, { nameRu: { contains: s, mode: 'insensitive' } }];
    }
    const orderBy: Prisma.ProductOrderByWithRelationInput =
      q.sort === 'cheap' ? { price: 'asc' } : q.sort === 'expensive' ? { price: 'desc' } : { createdAt: 'desc' };
    const list = await prisma.product.findMany({ where, orderBy, include: S.productInclude, take: 200 });
    return list.map(S.product);
  });

  app.get<{ Params: { id: string } }>('/products/:id', async (req, reply) => {
    const p = await prisma.product.findFirst({ where: { id: req.params.id, isActive: true }, include: S.productInclude });
    if (!p) return reply.code(404).send({ error: 'NOT_FOUND' });
    return S.product(p);
  });

  app.get('/settings/shop', async () => {
    const s = await prisma.setting.findUnique({ where: { key: 'shop' } });
    return s?.value ?? {};
  });
}
