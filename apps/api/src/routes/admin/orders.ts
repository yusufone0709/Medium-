import type { FastifyInstance } from 'fastify';
import type { OrderStatus, Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../db.js';
import * as S from '../../serialize.js';
import { allowedNext, changeOrderStatus, StatusError } from '../../services/orderStatus.js';

const STATUSES = ['new', 'confirmed', 'preparing', 'shipped', 'ready', 'delivered', 'received', 'cancelled'] as const;
const include = { items: true, history: true, user: true } as const;

type O = Prisma.OrderGetPayload<{ include: typeof include }>;
const adminOrder = (o: O) => ({
  ...S.order(o),
  next: allowedNext(o.status, o.deliveryType),
  user: { firstName: o.user.firstName, username: o.user.username, telegramId: String(o.user.telegramId) },
});

/** Toshkent vaqti bo'yicha bugungi kun boshi */
function startOfTodayTashkent() {
  const now = new Date();
  const t = new Date(now.getTime() + 5 * 3600_000);
  t.setUTCHours(0, 0, 0, 0);
  return new Date(t.getTime() - 5 * 3600_000);
}

export async function adminOrderRoutes(app: FastifyInstance) {
  app.get('/stats', async () => {
    const since = startOfTodayTashkent();
    const [newCount, today, lowStock] = await Promise.all([
      prisma.order.count({ where: { status: 'new' } }),
      prisma.order.aggregate({ where: { createdAt: { gte: since }, status: { not: 'cancelled' } }, _sum: { total: true }, _count: true }),
      prisma.variant.count({ where: { stock: { lte: 1 }, color: { product: { isActive: true } } } }),
    ]);
    return { newOrders: newCount, todayOrders: today._count, todayRevenue: today._sum.total ?? 0, lowStock };
  });

  app.get('/orders', async (req) => {
    const q = z
      .object({ status: z.enum(STATUSES).optional(), active: z.string().optional(), search: z.string().max(50).optional(), page: z.coerce.number().int().min(1).default(1) })
      .parse(req.query);
    const where: Prisma.OrderWhereInput = {};
    if (q.status) where.status = q.status;
    else if (q.active === '1') where.status = { in: ['new', 'confirmed', 'preparing', 'shipped', 'ready'] };
    const s = q.search?.trim();
    if (s) {
      const asId = Number(s.replace(/\D/g, ''));
      where.OR = [
        { customerName: { contains: s, mode: 'insensitive' } },
        { phone: { contains: s.replace(/\s/g, '').slice(-7) } },
        ...(asId ? [{ id: asId }] : []),
      ];
    }
    const take = 30;
    const [list, total] = await Promise.all([
      prisma.order.findMany({ where, orderBy: { createdAt: 'desc' }, include, take, skip: (q.page - 1) * take }),
      prisma.order.count({ where }),
    ]);
    return { items: list.map(adminOrder), total, pages: Math.max(1, Math.ceil(total / take)) };
  });

  app.get<{ Params: { id: string } }>('/orders/:id', async (req, reply) => {
    const o = await prisma.order.findUnique({ where: { id: Number(req.params.id) || 0 }, include });
    if (!o) return reply.code(404).send({ error: 'NOT_FOUND' });
    return adminOrder(o);
  });

  app.post<{ Params: { id: string } }>('/orders/:id/status', async (req, reply) => {
    const body = z.object({ status: z.enum(STATUSES), trackNumber: z.string().trim().max(64).optional() }).parse(req.body);
    try {
      await changeOrderStatus(Number(req.params.id) || 0, body.status as OrderStatus, { byUserId: req.user!.id, trackNumber: body.trackNumber || undefined });
    } catch (e) {
      if (e instanceof StatusError) return reply.code(e.code === 'NOT_FOUND' ? 404 : 409).send({ error: e.code });
      throw e;
    }
    const o = await prisma.order.findUniqueOrThrow({ where: { id: Number(req.params.id) }, include });
    return adminOrder(o);
  });
}
