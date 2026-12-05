process.env.DEV_AUTH = '1';
process.env.ADMIN_IDS = '900';
process.env.UPLOAD_DIR = '/tmp/medium-test-uploads';

import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';
import sharp from 'sharp';
import { buildApp } from '../src/app.js';
import { prisma } from '../src/db.js';

let app: FastifyInstance;
const ADMIN = { 'x-dev-user-id': '900' };
const CUSTOMER = { 'x-dev-user-id': '777201' };
const createdIds: string[] = [];

const product = (over: Record<string, unknown> = {}) => ({
  name: { uz: 'Test ko‘ylak', ru: 'Тест рубашка' },
  description: { uz: 'Tavsif', ru: 'Описание' },
  composition: { uz: '', ru: '' },
  categoryId: 'shirts',
  price: 300000,
  oldPrice: 400000,
  isNew: true,
  isActive: true,
  sizes: ['M', 'L'],
  colors: [
    { name: { uz: 'Oq', ru: 'Белый' }, hex: '#FFFFFF', images: ['/uploads/a.webp'], stock: { M: 2, L: 0 } },
    { name: { uz: 'Oq', ru: 'Белый 2' }, hex: '#F0F0F0', images: [], stock: { M: 1 } },
  ],
  ...over,
});

before(async () => {
  app = await buildApp({ logger: false });
});
after(async () => {
  await prisma.product.deleteMany({ where: { id: { in: createdIds } } });
  await app.close();
  await prisma.$disconnect();
});

describe('Admin API', () => {
  test('oddiy mijoz admin API ga kira olmaydi', async () => {
    assert.equal((await app.inject({ url: '/api/admin/stats', headers: CUSTOMER })).statusCode, 403);
    assert.equal((await app.inject({ url: '/api/admin/stats' })).statusCode, 401);
    assert.equal((await app.inject({ url: '/api/admin/stats', headers: ADMIN })).statusCode, 200);
  });

  test('mahsulot yaratish, tahrirlash, ombor', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/admin/products', headers: ADMIN, payload: product() });
    assert.equal(res.statusCode, 201, res.body);
    const p = res.json();
    createdIds.push(p.id);
    assert.deepEqual(p.colors.map((c: { id: string }) => c.id), ['oq', 'oq-2']);
    assert.deepEqual(p.stock, { 'oq|M': 2, 'oq|L': 0, 'oq-2|M': 1, 'oq-2|L': 0 });

    // Mijozlarga ko'rinadi
    assert.equal((await app.inject(`/api/products/${p.id}`)).statusCode, 200);

    // Tahrirlash: ikkinchi rang olib tashlanadi, XL qo'shiladi, birinchi rang ID'si saqlanadi
    const colorRowId = (await prisma.productColor.findFirstOrThrow({ where: { productId: p.id, code: 'oq' } })).id;
    const upd = await app.inject({
      method: 'PUT', url: `/api/admin/products/${p.id}`, headers: ADMIN,
      payload: product({ price: 350000, oldPrice: null, sizes: ['M', 'L', 'XL'], colors: [{ id: 'oq', name: { uz: 'Oq', ru: 'Белый' }, hex: '#FFFFFF', images: [], stock: { M: 5, L: 1, XL: 3 } }] }),
    });
    assert.equal(upd.statusCode, 200, upd.body);
    const u = upd.json();
    assert.equal(u.price, 350000);
    assert.equal(u.oldPrice, undefined);
    assert.deepEqual(u.stock, { 'oq|M': 5, 'oq|L': 1, 'oq|XL': 3 });
    assert.equal((await prisma.productColor.findFirstOrThrow({ where: { productId: p.id, code: 'oq' } })).id, colorRowId);

    const st = await app.inject({ method: 'PUT', url: `/api/admin/products/${p.id}/stock`, headers: ADMIN, payload: { stock: { 'oq|L': 9 } } });
    assert.equal(st.json().stock['oq|L'], 9);
    assert.equal(st.json().stock['oq|M'], 5);

    // Yashirilgan mahsulot mijozga ko'rinmaydi
    await app.inject({ method: 'PUT', url: `/api/admin/products/${p.id}`, headers: ADMIN, payload: product({ isActive: false }) });
    assert.equal((await app.inject(`/api/products/${p.id}`)).statusCode, 404);
  });

  test("noto'g'ri mahsulot ma'lumoti rad etiladi", async () => {
    const r = await app.inject({ method: 'POST', url: '/api/admin/products', headers: ADMIN, payload: product({ price: -5, colors: [] }) });
    assert.equal(r.statusCode, 400);
  });

  test('rasm yuklash: WebP ga aylantiriladi va ochiladi; rasm bo‘lmagan fayl rad etiladi', async () => {
    const png = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#3F2320' } }).png().toBuffer();
    const boundary = '----medium';
    const body = (name: string, buf: Buffer) =>
      Buffer.concat([
        Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${name}"\r\nContent-Type: application/octet-stream\r\n\r\n`),
        buf,
        Buffer.from(`\r\n--${boundary}--\r\n`),
      ]);
    const headers = { ...ADMIN, 'content-type': `multipart/form-data; boundary=${boundary}` };
    const r = await app.inject({ method: 'POST', url: '/api/admin/upload', headers, payload: body('a.png', png) });
    assert.equal(r.statusCode, 200, r.body);
    const img = await app.inject(r.json().url);
    assert.equal(img.statusCode, 200);
    const meta = await sharp(img.rawPayload).metadata();
    assert.equal(meta.format, 'webp');
    assert.equal(meta.width, 1400);

    const bad = await app.inject({ method: 'POST', url: '/api/admin/upload', headers, payload: body('x.png', Buffer.from('not an image')) });
    assert.equal(bad.statusCode, 400);
  });

  test("admin buyurtma holatini o'zgartiradi, noto'g'ri tartib rad etiladi", async () => {
    const o = await app.inject({
      method: 'POST', url: '/api/orders', headers: CUSTOMER,
      payload: { customer: { name: 'Admin Test', phone: '+998 90 000 00 01' }, delivery: { type: 'pickup' }, items: [{ productId: 'p2', colorId: 'navy', size: 'L', qty: 1 }] },
    });
    assert.equal(o.statusCode, 201, o.body);
    const id = o.json().id;
    const list = (await app.inject({ url: '/api/admin/orders?active=1', headers: ADMIN })).json();
    const mine = list.items.find((x: { id: number }) => x.id === id);
    assert.deepEqual(mine.next, ['confirmed', 'cancelled']);

    const bad = await app.inject({ method: 'POST', url: `/api/admin/orders/${id}/status`, headers: ADMIN, payload: { status: 'received' } });
    assert.equal(bad.statusCode, 409);
    const ok = await app.inject({ method: 'POST', url: `/api/admin/orders/${id}/status`, headers: ADMIN, payload: { status: 'cancelled' } });
    assert.equal(ok.json().status, 'cancelled');

    const found = (await app.inject({ url: `/api/admin/orders?search=${id}`, headers: ADMIN })).json();
    assert.equal(found.items[0].id, id);
  });

  test("mahsuloti bor kategoriyani o'chirib bo'lmaydi; yangi kategoriya", async () => {
    assert.equal((await app.inject({ method: 'DELETE', url: '/api/admin/categories/shoes', headers: ADMIN })).statusCode, 409);
    const c = await app.inject({ method: 'POST', url: '/api/admin/categories', headers: ADMIN, payload: { name: { uz: 'Test kategoriya', ru: 'Тест' } } });
    assert.equal(c.statusCode, 201);
    assert.equal(c.json().id, 'test-kategoriya');
    assert.equal((await app.inject({ method: 'DELETE', url: `/api/admin/categories/${c.json().id}`, headers: ADMIN })).statusCode, 200);
  });

  test('do‘kon sozlamalari', async () => {
    const before = (await app.inject('/api/settings/shop')).json();
    const payload = { ...before, phone: '+998 71 000 00 00' };
    assert.equal((await app.inject({ method: 'PUT', url: '/api/admin/settings/shop', headers: ADMIN, payload })).statusCode, 200);
    assert.equal((await app.inject('/api/settings/shop')).json().phone, '+998 71 000 00 00');
    await app.inject({ method: 'PUT', url: '/api/admin/settings/shop', headers: ADMIN, payload: before });
  });
});
