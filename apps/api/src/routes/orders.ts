import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireUser } from '../auth.js';
import { prisma } from '../db.js';
import { events } from '../events.js';
import * as S from '../serialize.js';

const phoneRe = /^\+998 ?\d{2} ?\d{3} ?\d{2} ?\d{2}$/;

const newOrder = z.object({
  customer: z.object({ name: z.string().trim().min(2).max(100), phone: z.string().trim().regex(phoneRe) }),
  delivery: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('bts'),
      region: z.string().trim().min(2).max(100),
      district: z.string().trim().min(2).max(100),
      branch: z.string().trim().min(3).max(200),
    }),
    z.object({ type: z.literal('pickup') }),
  ]),
  payment: z.enum(['on_receive']).default('on_receive'), // Payme/Click — 7-bosqichda
  comment: z.string().trim().max(500).optional(),
  items: z
    .array(z.object({ productId: z.string(), colorId: z.string(), size: z.string(), qty: z.number().int().min(1).max(20) }))
    .min(1)
    .max(50),
});

class StockError extends Error {
  constructor(public items: { productId: string; colorId: string; size: string; available: number }[]) {
    super('OUT_OF_STOCK');
  }
}

const orderInclude = { items: true, history: true } as const;

export async function orderRoutes(app: FastifyInstance) {
  app.post('/orders', { preHandler: requireUser }, async (req, reply) => {
    const parsed = newOrder.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'VALIDATION', issues: parsed.error.issues });
    const body = parsed.data;
    const user = req.user!;

    try {
      const order = await prisma.$transaction(async (tx) => {
        const short: StockError['items'] = [];
        const lines = [];
        for (const it of body.items) {
          const variant = await tx.variant.findFirst({
            where: { size: it.size, color: { code: it.colorId, productId: it.productId, product: { isActive: true } } },
            include: { color: { include: { product: true } } },
          });
          if (!variant) {
            short.push({ ...it, available: 0 });
            continue;
          }
          // Shartli kamaytirish — bir vaqtda ikki mijoz oxirgi donani ola olmaydi
          const upd = await tx.variant.updateMany({ where: { id: variant.id, stock: { gte: it.qty } }, data: { stock: { decrement: it.qty } } });
          if (upd.count === 0) {
            short.push({ ...it, available: variant.stock });
            continue;
          }
          const p = variant.color.product;
          lines.push({
            variantId: variant.id,
            productId: p.id,
            nameUz: p.nameUz,
            nameRu: p.nameRu,
            colorUz: variant.color.nameUz,
            colorRu: variant.color.nameRu,
            size: variant.size,
            image: variant.color.images[0] ?? '',
            price: p.price, // narx har doim bazadan olinadi, mijozdan emas
            qty: it.qty,
          });
        }
        if (short.length) throw new StockError(short);

        const d = body.delivery;
        return tx.order.create({
          data: {
            userId: user.id,
            customerName: body.customer.name,
            phone: body.customer.phone,
            deliveryType: d.type,
            ...(d.type === 'bts' ? { region: d.region, district: d.district, branch: d.branch } : {}),
            payment: body.payment,
            comment: body.comment || null,
            total: lines.reduce((s, l) => s + l.price * l.qty, 0),
            items: { create: lines },
            history: { create: { status: 'new' } },
          },
          include: orderInclude,
        });
      });

      await prisma.user.update({ where: { id: user.id }, data: { phone: body.customer.phone } });
      await events.emitEvent('order.created', { orderId: order.id });
      return reply.code(201).send(S.order(order));
    } catch (e) {
      if (e instanceof StockError) return reply.code(409).send({ error: 'OUT_OF_STOCK', items: e.items });
      throw e;
    }
  });

  app.get('/orders/my', { preHandler: requireUser }, async (req) => {
    const list = await prisma.order.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' }, include: orderInclude, take: 100 });
    return list.map(S.order);
  });

  app.get<{ Params: { id: string } }>('/orders/:id', { preHandler: requireUser }, async (req, reply) => {
    const id = Number(req.params.id);
    const o = Number.isInteger(id) ? await prisma.order.findUnique({ where: { id }, include: orderInclude }) : null;
    // Mijoz faqat o'z buyurtmasini ko'radi; admin — hammasini
    if (!o || (o.userId !== req.user!.id && req.user!.role !== 'ADMIN')) return reply.code(404).send({ error: 'NOT_FOUND' });
    return S.order(o);
  });
}
