// Server testlari. Ishga tushirish: npm test  (PostgreSQL ishlab turishi va seed qilingan bo'lishi kerak)
process.env.BOT_TOKEN = '123456:TEST_TOKEN';
process.env.DEV_AUTH = '1';
process.env.ADMIN_IDS = '900';

import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { prisma } from '../src/db.js';
import { signInitData, verifyInitData } from '../src/telegramAuth.js';

let app: FastifyInstance;
const CUSTOMER = { 'x-dev-user-id': '777001' };
const OTHER = { 'x-dev-user-id': '777002' };

const stockOf = async (productId: string, code: string, size: string) =>
  (await prisma.variant.findFirstOrThrow({ where: { size, color: { code, productId } } })).stock;
const setStock = (productId: string, code: string, size: string, stock: number) =>
  prisma.variant.updateMany({ where: { size, color: { code, productId } }, data: { stock } });

const orderBody = (qty = 1, size = '42') => ({
  customer: { name: 'Test Mijoz', phone: '+998 90 123 45 67' },
  delivery: { type: 'bts', region: 'Samarqand viloyati', district: 'Samarqand shahri', branch: 'BTS Registon' },
  items: [{ productId: 'p1', colorId: 'brown', size, qty }],
});

before(async () => {
  app = await buildApp({ logger: false });
});
after(async () => {
  await app.close();
  await prisma.$disconnect();
});

describe('Telegram initData', () => {
  const fields = { auth_date: String(Math.floor(Date.now() / 1000)), user: JSON.stringify({ id: 42, first_name: 'Ali' }) };

  test("to'g'ri imzo qabul qilinadi", () => {
    const user = verifyInitData(signInitData(fields, process.env.BOT_TOKEN!), process.env.BOT_TOKEN!);
    assert.equal(user?.id, 42);
  });

  test("soxta imzo rad etiladi", () => {
    assert.equal(verifyInitData(signInitData(fields, 'other:token'), process.env.BOT_TOKEN!), null);
  });

  test("o'zgartirilgan ma'lumot rad etiladi", () => {
    const signed = signInitData(fields, process.env.BOT_TOKEN!).replace('Ali', 'Vali');
    assert.equal(verifyInitData(signed, process.env.BOT_TOKEN!), null);
  });

  test('eskirgan initData rad etiladi', () => {
    const old = { ...fields, auth_date: String(Math.floor(Date.now() / 1000) - 3 * 86400) };
    assert.equal(verifyInitData(signInitData(old, process.env.BOT_TOKEN!), process.env.BOT_TOKEN!), null);
  });

  test('imzolangan initData bilan /api/me ishlaydi', async () => {
    const res = await app.inject({ url: '/api/me', headers: { authorization: 'tma ' + signInitData(fields, process.env.BOT_TOKEN!) } });
    assert.equal(res.statusCode, 200);
    assert.equal(res.json().firstName, 'Ali');
  });
});

describe('Katalog', () => {
  test('kategoriyalar va mahsulotlar', async () => {
    const cats = (await app.inject('/api/categories')).json();
    assert.ok(cats.some((c: { id: string }) => c.id === 'shoes'));
    const shoes = (await app.inject('/api/products?categoryId=shoes')).json();
    assert.ok(shoes.every((p: { categoryId: string }) => p.categoryId === 'shoes'));
    const sale = (await app.inject('/api/products?sale=true')).json();
    assert.ok(sale.length > 0 && sale.every((p: { oldPrice?: number }) => p.oldPrice));
    const notSale = (await app.inject('/api/products?sale=false')).json();
    assert.ok(notSale.length > sale.length);
  });

  test('qidiruv (katta-kichik harfga qaramaydi)', async () => {
    const r = (await app.inject('/api/products?search=ZAMSH')).json();
    assert.equal(r[0]?.id, 'p1');
  });

  test("arzonlari bo'yicha saralash", async () => {
    const r = (await app.inject('/api/products?sort=cheap')).json() as { price: number }[];
    assert.deepEqual(r.map((p) => p.price), [...r.map((p) => p.price)].sort((a, b) => a - b));
  });
});

describe('Buyurtmalar', () => {
  test("kirmagan foydalanuvchi buyurtma bera olmaydi", async () => {
    const res = await app.inject({ method: 'POST', url: '/api/orders', payload: orderBody() });
    assert.equal(res.statusCode, 401);
  });

  test("noto'g'ri ma'lumot rad etiladi", async () => {
    const res = await app.inject({ method: 'POST', url: '/api/orders', headers: CUSTOMER, payload: { ...orderBody(), customer: { name: 'A', phone: '123' } } });
    assert.equal(res.statusCode, 400);
  });

  test("buyurtma yaratiladi, narx bazadan olinadi, ombor kamayadi", async () => {
    await setStock('p1', 'brown', '42', 5);
    const res = await app.inject({ method: 'POST', url: '/api/orders', headers: CUSTOMER, payload: { ...orderBody(2), price: 1 } });
    assert.equal(res.statusCode, 201, res.body);
    const o = res.json();
    assert.ok(o.id >= 1001);
    assert.equal(o.total, 1290000 * 2);
    assert.equal(o.status, 'new');
    assert.equal(await stockOf('p1', 'brown', '42'), 3);

    const mine = (await app.inject({ url: '/api/orders/my', headers: CUSTOMER })).json();
    assert.ok(mine.some((x: { id: number }) => x.id === o.id));
    // Boshqa mijoz bu buyurtmani ko'ra olmaydi
    assert.equal((await app.inject({ url: `/api/orders/${o.id}`, headers: OTHER })).statusCode, 404);
    // Admin ko'ra oladi
    assert.equal((await app.inject({ url: `/api/orders/${o.id}`, headers: { 'x-dev-user-id': '900' } })).statusCode, 200);
  });

  test("omborda yetarli bo'lmasa 409 va ombor o'zgarmaydi", async () => {
    await setStock('p1', 'brown', '42', 1);
    const res = await app.inject({ method: 'POST', url: '/api/orders', headers: CUSTOMER, payload: orderBody(2) });
    assert.equal(res.statusCode, 409);
    assert.equal(res.json().items[0].available, 1);
    assert.equal(await stockOf('p1', 'brown', '42'), 1);
  });

  test("oxirgi donani bir vaqtda ikki kishi ololmaydi", async () => {
    await setStock('p1', 'brown', '42', 1);
    const [a, b] = await Promise.all([
      app.inject({ method: 'POST', url: '/api/orders', headers: CUSTOMER, payload: orderBody(1) }),
      app.inject({ method: 'POST', url: '/api/orders', headers: OTHER, payload: orderBody(1) }),
    ]);
    assert.deepEqual([a.statusCode, b.statusCode].sort(), [201, 409]);
    assert.equal(await stockOf('p1', 'brown', '42'), 0);
    await setStock('p1', 'brown', '42', 4);
  });
});
