// Bazadagi yozuvlarni frontend kutadigan ko'rinishga o'tkazish
import type { Banner, Category, Order, OrderItem, OrderStatusLog, Prisma } from '@prisma/client';

export const productInclude = {
  colors: { orderBy: { sort: 'asc' }, include: { variants: true } },
} satisfies Prisma.ProductInclude;

export type ProductFull = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const loc = (uz: string, ru: string) => ({ uz, ru });

export function category(c: Category) {
  return { id: c.id, name: loc(c.nameUz, c.nameRu), image: c.image ?? undefined };
}

export function product(p: ProductFull) {
  const stock: Record<string, number> = {};
  for (const c of p.colors) for (const v of c.variants) stock[`${c.code}|${v.size}`] = v.stock;
  return {
    id: p.id,
    name: loc(p.nameUz, p.nameRu),
    description: loc(p.descUz, p.descRu),
    composition: loc(p.compUz, p.compRu),
    categoryId: p.categoryId,
    price: p.price,
    oldPrice: p.oldPrice ?? undefined,
    isNew: p.isNew,
    createdAt: p.createdAt.toISOString(),
    colors: p.colors.map((c) => ({ id: c.code, name: loc(c.nameUz, c.nameRu), hex: c.hex, images: c.images })),
    sizes: p.sizes,
    stock,
  };
}

export function banner(b: Banner) {
  return {
    image: b.image,
    kicker: loc(b.kickerUz, b.kickerRu),
    title: loc(b.titleUz, b.titleRu),
    subtitle: loc(b.subtitleUz, b.subtitleRu),
    to: b.link,
  };
}

export function order(o: Order & { items: OrderItem[]; history: OrderStatusLog[] }) {
  return {
    id: o.id,
    createdAt: o.createdAt.toISOString(),
    status: o.status,
    history: o.history.sort((a, b) => +a.at - +b.at).map((h) => ({ status: h.status, at: h.at.toISOString() })),
    customer: { name: o.customerName, phone: o.phone },
    delivery: {
      type: o.deliveryType,
      region: o.region ?? undefined,
      district: o.district ?? undefined,
      branch: o.branch ?? undefined,
      trackNumber: o.trackNumber ?? undefined,
    },
    payment: o.payment,
    paymentStatus: o.paymentStatus,
    comment: o.comment ?? undefined,
    items: o.items.map((i) => ({
      productId: i.productId ?? '',
      name: loc(i.nameUz, i.nameRu),
      colorName: loc(i.colorUz, i.colorRu),
      size: i.size,
      image: i.image,
      price: i.price,
      qty: i.qty,
    })),
    total: o.total,
  };
}
