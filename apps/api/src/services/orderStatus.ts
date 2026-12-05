// Buyurtma holatini o'zgartirishning YAGONA joyi.
// Telegram bot ham, admin panel ham shu funksiyadan foydalanadi.
import type { OrderStatus } from '@prisma/client';
import { prisma } from '../db.js';
import { events } from '../events.js';

/** Qaysi holatdan qaysi holatga o'tish mumkin */
const NEXT: Record<OrderStatus, { bts: OrderStatus[]; pickup: OrderStatus[] }> = {
  new: { bts: ['confirmed', 'cancelled'], pickup: ['confirmed', 'cancelled'] },
  confirmed: { bts: ['preparing', 'cancelled'], pickup: ['preparing', 'cancelled'] },
  preparing: { bts: ['shipped', 'cancelled'], pickup: ['ready', 'cancelled'] },
  shipped: { bts: ['delivered'], pickup: [] },
  ready: { bts: [], pickup: ['received', 'cancelled'] },
  delivered: { bts: [], pickup: [] },
  received: { bts: [], pickup: [] },
  cancelled: { bts: [], pickup: [] },
};

export function allowedNext(status: OrderStatus, deliveryType: 'bts' | 'pickup') {
  return NEXT[status][deliveryType];
}

export class StatusError extends Error {
  constructor(public code: 'NOT_FOUND' | 'BAD_TRANSITION' | 'TRACK_REQUIRED') {
    super(code);
  }
}

export async function changeOrderStatus(
  orderId: number,
  status: OrderStatus,
  opts: { byUserId?: number; trackNumber?: string; note?: string } = {},
) {
  const order = await prisma.$transaction(async (tx) => {
    // Qatorni qulflaymiz — ikki admin bir vaqtda bossa ham holat bir marta o'zgaradi
    await tx.$executeRaw`SELECT id FROM "Order" WHERE id = ${orderId} FOR UPDATE`;
    const o = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!o) throw new StatusError('NOT_FOUND');
    if (!allowedNext(o.status, o.deliveryType).includes(status)) throw new StatusError('BAD_TRANSITION');

    // Bekor qilinsa — mahsulotlar omborga qaytadi
    if (status === 'cancelled') {
      for (const it of o.items) {
        if (it.variantId) await tx.variant.updateMany({ where: { id: it.variantId }, data: { stock: { increment: it.qty } } });
      }
    }

    return tx.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(opts.trackNumber ? { trackNumber: opts.trackNumber } : {}),
        history: { create: { status, byUserId: opts.byUserId, note: opts.note } },
      },
    });
  });

  await events.emitEvent('order.status', { orderId: order.id, status: order.status });
  return order;
}
