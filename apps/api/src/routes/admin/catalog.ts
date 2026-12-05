import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../db.js';
import * as S from '../../serialize.js';
import { saveImage } from '../../services/storage.js';

const loc = z.object({ uz: z.string().trim().max(2000), ru: z.string().trim().max(2000) });
const locReq = z.object({ uz: z.string().trim().min(1).max(200), ru: z.string().trim().min(1).max(200) });
const imageUrl = z.string().max(500).regex(/^(\/|https:\/\/)/);

const productBody = z.object({
  name: locReq,
  description: loc,
  composition: loc,
  categoryId: z.string(),
  price: z.number().int().min(0).max(1_000_000_000),
  oldPrice: z.number().int().min(0).max(1_000_000_000).nullable().optional(),
  isNew: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sizes: z.array(z.string().trim().min(1).max(10)).min(1).max(20),
  colors: z
    .array(
      z.object({
        id: z.string().max(40).optional(), // mavjud rang kodi
        name: locReq,
        hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        images: z.array(imageUrl).max(10),
        stock: z.record(z.string(), z.number().int().min(0).max(100000)),
      }),
    )
    .min(1)
    .max(12),
});
type ProductBody = z.infer<typeof productBody>;

const slug = (s: string) =>
  s.toLowerCase().replace(/[‘’'`ʻʼ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'c';

const adminProduct = (p: S.ProductFull) => ({ ...S.product(p), isActive: p.isActive });

/** Mahsulot ma'lumotlarini, ranglar va omborni saqlaydi (mavjud ombor yozuvlarini o'chirmasdan yangilaydi) */
async function saveProduct(id: string | null, b: ProductBody) {
  return prisma.$transaction(async (tx) => {
    const data = {
      nameUz: b.name.uz, nameRu: b.name.ru,
      descUz: b.description.uz, descRu: b.description.ru,
      compUz: b.composition.uz, compRu: b.composition.ru,
      categoryId: b.categoryId, price: b.price,
      oldPrice: b.oldPrice && b.oldPrice > b.price ? b.oldPrice : null,
      isNew: b.isNew, isActive: b.isActive, sizes: [...new Set(b.sizes)],
    };
    const product = id ? await tx.product.update({ where: { id }, data }) : await tx.product.create({ data });
    const existing = await tx.productColor.findMany({ where: { productId: product.id } });

    const used = new Set<string>();
    const keep: number[] = [];
    for (const [i, c] of b.colors.entries()) {
      const isExisting = !!c.id && existing.some((e) => e.code === c.id);
      let code = isExisting ? c.id! : slug(c.name.uz);
      if (!isExisting) {
        // Yangi rang — boshqa ranglar bilan to'qnashmaydigan kod
        const taken = (x: string) => used.has(x) || existing.some((e) => e.code === x);
        for (let n = 2, base = code; taken(code); n++) code = `${base}-${n}`;
      }
      used.add(code);
      const color = await tx.productColor.upsert({
        where: { productId_code: { productId: product.id, code } },
        create: { productId: product.id, code, nameUz: c.name.uz, nameRu: c.name.ru, hex: c.hex, images: c.images, sort: i },
        update: { nameUz: c.name.uz, nameRu: c.name.ru, hex: c.hex, images: c.images, sort: i },
      });
      keep.push(color.id);
      for (const size of data.sizes) {
        const stock = c.stock[size] ?? 0;
        await tx.variant.upsert({ where: { colorId_size: { colorId: color.id, size } }, create: { colorId: color.id, size, stock }, update: { stock } });
      }
      await tx.variant.deleteMany({ where: { colorId: color.id, size: { notIn: data.sizes } } });
    }
    await tx.productColor.deleteMany({ where: { productId: product.id, id: { notIn: keep } } });
    return tx.product.findUniqueOrThrow({ where: { id: product.id }, include: S.productInclude });
  });
}

export async function adminCatalogRoutes(app: FastifyInstance) {
  // ---------- Rasm yuklash ----------
  app.post('/upload', async (req, reply) => {
    const file = await req.file({ limits: { fileSize: 15 * 1024 * 1024 } });
    if (!file) return reply.code(400).send({ error: 'NO_FILE' });
    const buf = await file.toBuffer();
    return { url: await saveImage(buf) };
  });

  // ---------- Mahsulotlar ----------
  app.get('/products', async () => {
    const list = await prisma.product.findMany({ orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }], include: S.productInclude });
    return list.map(adminProduct);
  });

  app.get<{ Params: { id: string } }>('/products/:id', async (req, reply) => {
    const p = await prisma.product.findUnique({ where: { id: req.params.id }, include: S.productInclude });
    return p ? adminProduct(p) : reply.code(404).send({ error: 'NOT_FOUND' });
  });

  app.post('/products', async (req, reply) => {
    const b = productBody.parse(req.body);
    if (!(await prisma.category.count({ where: { id: b.categoryId } }))) return reply.code(400).send({ error: 'BAD_CATEGORY' });
    return reply.code(201).send(adminProduct(await saveProduct(null, b)));
  });

  app.put<{ Params: { id: string } }>('/products/:id', async (req, reply) => {
    const b = productBody.parse(req.body);
    if (!(await prisma.product.count({ where: { id: req.params.id } }))) return reply.code(404).send({ error: 'NOT_FOUND' });
    if (!(await prisma.category.count({ where: { id: b.categoryId } }))) return reply.code(400).send({ error: 'BAD_CATEGORY' });
    return adminProduct(await saveProduct(req.params.id, b));
  });

  app.delete<{ Params: { id: string } }>('/products/:id', async (req) => {
    // Buyurtmalar tarixida nusxa saqlanadi, shuning uchun o'chirish xavfsiz
    await prisma.product.deleteMany({ where: { id: req.params.id } });
    return { ok: true };
  });

  /** Faqat ombor qoldiqlarini yangilash: { stock: { "rangKodi|o'lcham": son } } */
  app.put<{ Params: { id: string } }>('/products/:id/stock', async (req, reply) => {
    const { stock } = z.object({ stock: z.record(z.string(), z.number().int().min(0).max(100000)) }).parse(req.body);
    const p = await prisma.product.findUnique({ where: { id: req.params.id }, include: S.productInclude });
    if (!p) return reply.code(404).send({ error: 'NOT_FOUND' });
    await prisma.$transaction(
      p.colors.flatMap((c) =>
        p.sizes
          .filter((size) => stock[`${c.code}|${size}`] !== undefined)
          .map((size) =>
            prisma.variant.upsert({
              where: { colorId_size: { colorId: c.id, size } },
              create: { colorId: c.id, size, stock: stock[`${c.code}|${size}`] },
              update: { stock: stock[`${c.code}|${size}`] },
            }),
          ),
      ),
    );
    return adminProduct(await prisma.product.findUniqueOrThrow({ where: { id: p.id }, include: S.productInclude }));
  });

  // ---------- Kategoriyalar ----------
  const categoryBody = z.object({ name: locReq, image: imageUrl.nullable().optional(), sort: z.number().int().optional(), isActive: z.boolean().optional() });

  app.get('/categories', async () => {
    const list = await prisma.category.findMany({ orderBy: { sort: 'asc' }, include: { _count: { select: { products: true } } } });
    return list.map((c) => ({ ...S.category(c), sort: c.sort, isActive: c.isActive, productCount: c._count.products }));
  });

  app.post('/categories', async (req, reply) => {
    const b = categoryBody.parse(req.body);
    let id = slug(b.name.uz);
    for (let n = 2; await prisma.category.count({ where: { id } }); n++) id = `${slug(b.name.uz)}-${n}`;
    const sort = b.sort ?? (await prisma.category.count());
    const c = await prisma.category.create({ data: { id, nameUz: b.name.uz, nameRu: b.name.ru, image: b.image ?? null, sort, isActive: b.isActive ?? true } });
    return reply.code(201).send(S.category(c));
  });

  app.put<{ Params: { id: string } }>('/categories/:id', async (req, reply) => {
    const b = categoryBody.parse(req.body);
    const r = await prisma.category.updateMany({
      where: { id: req.params.id },
      data: { nameUz: b.name.uz, nameRu: b.name.ru, image: b.image ?? null, ...(b.sort !== undefined ? { sort: b.sort } : {}), ...(b.isActive !== undefined ? { isActive: b.isActive } : {}) },
    });
    return r.count ? { ok: true } : reply.code(404).send({ error: 'NOT_FOUND' });
  });

  app.delete<{ Params: { id: string } }>('/categories/:id', async (req, reply) => {
    if (await prisma.product.count({ where: { categoryId: req.params.id } })) return reply.code(409).send({ error: 'HAS_PRODUCTS' });
    await prisma.category.deleteMany({ where: { id: req.params.id } });
    return { ok: true };
  });

  // ---------- Bannerlar ----------
  const bannerBody = z.object({
    image: imageUrl, kicker: loc, title: locReq, subtitle: loc,
    to: z.string().max(200).regex(/^\//), sort: z.number().int().default(0), isActive: z.boolean().default(true),
  });
  const bannerData = (b: z.infer<typeof bannerBody>) => ({
    image: b.image, kickerUz: b.kicker.uz, kickerRu: b.kicker.ru, titleUz: b.title.uz, titleRu: b.title.ru,
    subtitleUz: b.subtitle.uz, subtitleRu: b.subtitle.ru, link: b.to, sort: b.sort, isActive: b.isActive,
  });

  app.get('/banners', async () => {
    const list = await prisma.banner.findMany({ orderBy: { sort: 'asc' } });
    return list.map((b) => ({ ...S.banner(b), id: b.id, sort: b.sort, isActive: b.isActive }));
  });
  app.post('/banners', async (req, reply) => {
    const b = await prisma.banner.create({ data: bannerData(bannerBody.parse(req.body)) });
    return reply.code(201).send({ id: b.id });
  });
  app.put<{ Params: { id: string } }>('/banners/:id', async (req, reply) => {
    const r = await prisma.banner.updateMany({ where: { id: Number(req.params.id) || 0 }, data: bannerData(bannerBody.parse(req.body)) });
    return r.count ? { ok: true } : reply.code(404).send({ error: 'NOT_FOUND' });
  });
  app.delete<{ Params: { id: string } }>('/banners/:id', async (req) => {
    await prisma.banner.deleteMany({ where: { id: Number(req.params.id) || 0 } });
    return { ok: true };
  });

  // ---------- Do'kon sozlamalari ----------
  app.put('/settings/shop', async (req) => {
    const value = z.object({ pickupPoint: locReq, address: loc, hours: loc, phone: z.string().trim().max(50) }).parse(req.body);
    await prisma.setting.upsert({ where: { key: 'shop' }, create: { key: 'shop', value }, update: { value } });
    return value;
  });
}
