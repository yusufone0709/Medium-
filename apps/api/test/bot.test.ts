// Bot testlari: Telegram serveriga ulanmasdan, bot yuborgan so'rovlarni ushlab tekshiramiz.
process.env.BOT_TOKEN = '123456:TEST_TOKEN';
process.env.DEV_AUTH = '1';
process.env.ADMIN_IDS = '900';
process.env.ADMIN_CHAT_ID = '-100500';
process.env.WEBAPP_URL = 'https://shop.example';

import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { prisma } from '../src/db.js';
import { attachBotEvents, createBot, WEBHOOK_PATH, webhookSecret } from '../src/bot/index.js';

type Call = { method: string; payload: Record<string, any> };
const calls: Call[] = [];
let msgId = 100;
let app: FastifyInstance;
const BOT_ID = 555;
const bot = createBot(process.env.BOT_TOKEN!, { id: BOT_ID, is_bot: true, first_name: 'MEDIUM', username: 'medium_test_bot' } as any);

bot.api.config.use(async (_prev, method, payload: any) => {
  calls.push({ method, payload });
  const result =
    method === 'sendMessage'
      ? { message_id: ++msgId, date: 0, chat: { id: payload.chat_id, type: 'private' }, text: payload.text }
      : true;
  return { ok: true, result } as any;
});
attachBotEvents(bot);

const CUSTOMER_TG = 777101;
const ADMIN_TG = 900;
let updateId = 1;

const waitFor = async <T>(fn: () => T | undefined, ms = 3000): Promise<T> => {
  const t0 = Date.now();
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() - t0 > ms) throw new Error('waitFor timeout');
    await new Promise((r) => setTimeout(r, 20));
  }
};
const sentTo = (chat: number | string, re: RegExp) =>
  calls.find((c) => c.method === 'sendMessage' && String(c.payload.chat_id) === String(chat) && re.test(c.payload.text));
const press = (fromId: number, data: string) =>
  bot.handleUpdate({
    update_id: updateId++,
    callback_query: {
      id: String(updateId),
      from: { id: fromId, is_bot: false, first_name: 'U' },
      chat_instance: 'x',
      data,
      message: { message_id: 1, date: 0, chat: { id: -100500, type: 'supergroup', title: 'Admins' } } as any,
    },
  });
const statusOf = async (id: number) => (await prisma.order.findUniqueOrThrow({ where: { id } })).status;
const stock42 = async () => (await prisma.variant.findFirstOrThrow({ where: { size: '42', color: { code: 'brown', productId: 'p1' } } })).stock;

async function newOrder(deliveryType: 'bts' | 'pickup' = 'bts') {
  const res = await app.inject({
    method: 'POST',
    url: '/api/orders',
    headers: { 'x-dev-user-id': String(CUSTOMER_TG) },
    payload: {
      customer: { name: 'Bot Test', phone: '+998 90 111 22 33' },
      delivery: deliveryType === 'bts' ? { type: 'bts', region: 'Buxoro viloyati', district: 'Buxoro', branch: 'BTS markaz' } : { type: 'pickup' },
      items: [{ productId: 'p1', colorId: 'brown', size: '42', qty: 1 }],
    },
  });
  assert.equal(res.statusCode, 201, res.body);
  return res.json().id as number;
}

before(async () => {
  app = await buildApp({ logger: false, bot });
  await prisma.variant.updateMany({ where: { size: '42', color: { code: 'brown', productId: 'p1' } }, data: { stock: 10 } });
});
after(async () => {
  await prisma.variant.updateMany({ where: { size: '42', color: { code: 'brown', productId: 'p1' } }, data: { stock: 4 } });
  await app.close();
  await prisma.$disconnect();
});

describe('Telegram bot', () => {
  test('webhook: maxfiy kalitsiz so‘rov rad etiladi, kalit bilan qabul qilinadi', async () => {
    const update = {
      update_id: updateId++,
      message: { message_id: 1, date: 0, text: '/start', entities: [{ type: 'bot_command', offset: 0, length: 6 }],
        chat: { id: 4242, type: 'private', first_name: 'W' }, from: { id: 4242, is_bot: false, first_name: 'W' } },
    };
    const bad = await app.inject({ method: 'POST', url: WEBHOOK_PATH, payload: update, headers: { 'x-telegram-bot-api-secret-token': 'wrong' } });
    assert.equal(bad.statusCode, 401);
    assert.equal(sentTo(4242, /MEDIUM/), undefined);
    const ok = await app.inject({
      method: 'POST', url: WEBHOOK_PATH, payload: update,
      headers: { 'x-telegram-bot-api-secret-token': webhookSecret(process.env.BOT_TOKEN!) },
    });
    assert.equal(ok.statusCode, 200);
    assert.ok(sentTo(4242, /MEDIUM/));
  });

  test('/start — do‘konni ochish tugmasi', async () => {
    await bot.handleUpdate({
      update_id: updateId++,
      message: { message_id: 1, date: 0, text: '/start', entities: [{ type: 'bot_command', offset: 0, length: 6 }],
        chat: { id: 42, type: 'private', first_name: 'A' }, from: { id: 42, is_bot: false, first_name: 'A', language_code: 'ru' } },
    });
    const m = sentTo(42, /MEDIUM/)!;
    assert.match(m.payload.text, /Добро пожаловать/);
    assert.equal(m.payload.reply_markup.inline_keyboard[0][0].web_app.url, 'https://shop.example');
  });

  test('BTS buyurtma: guruhga kartochka → tasdiqlash → tayyorlash → trek bilan jo‘natish', async () => {
    const id = await newOrder('bts');

    const card = await waitFor(() => sentTo(-100500, new RegExp(`Buyurtma № ${id}`)));
    assert.match(card.payload.text, /Bot Test/);
    assert.match(card.payload.text, /Buxoro viloyati/);
    assert.match(card.payload.text, /1 290 000 so‘m/);
    const buttons = card.payload.reply_markup.inline_keyboard.flat().map((b: any) => b.callback_data);
    assert.deepEqual(buttons, [`st:${id}:confirmed`, `cx:${id}`]);
    await waitFor(() => sentTo(CUSTOMER_TG, new RegExp(`№ ${id}`)));
    await waitFor(async () => (await prisma.order.findUnique({ where: { id } }))?.adminMessageId);

    // Oddiy foydalanuvchi admin tugmasini bosa olmaydi
    await press(CUSTOMER_TG, `st:${id}:confirmed`);
    assert.equal(await statusOf(id), 'new');
    assert.ok(calls.some((c) => c.method === 'answerCallbackQuery' && c.payload.show_alert));

    await press(ADMIN_TG, `st:${id}:confirmed`);
    assert.equal(await statusOf(id), 'confirmed');
    await waitFor(() => sentTo(CUSTOMER_TG, /holati: <b>Tasdiqlandi/));
    await waitFor(() => calls.find((c) => c.method === 'editMessageText' && /Holat: <b>Tasdiqlandi/.test(c.payload.text)));

    // Noto'g'ri tartib (masalan, ikkinchi marta tasdiqlash) rad etiladi
    await press(ADMIN_TG, `st:${id}:confirmed`);
    assert.equal(await statusOf(id), 'confirmed');

    await press(ADMIN_TG, `st:${id}:preparing`);
    assert.equal(await statusOf(id), 'preparing');

    await press(ADMIN_TG, `trk:${id}`);
    const prompt = await waitFor(() => sentTo(-100500, /BTS trek raqamini/));
    assert.equal(prompt.payload.reply_markup.force_reply, true);

    await bot.handleUpdate({
      update_id: updateId++,
      message: {
        message_id: 50, date: 0, text: 'BTS123456',
        chat: { id: -100500, type: 'supergroup', title: 'Admins' }, from: { id: ADMIN_TG, is_bot: false, first_name: 'Admin' },
        reply_to_message: { message_id: 49, date: 0, text: prompt.payload.text, chat: { id: -100500, type: 'supergroup', title: 'Admins' },
          from: { id: BOT_ID, is_bot: true, first_name: 'MEDIUM' } } as any,
      },
    });
    const o = await prisma.order.findUniqueOrThrow({ where: { id } });
    assert.equal(o.status, 'shipped');
    assert.equal(o.trackNumber, 'BTS123456');
    await waitFor(() => sentTo(CUSTOMER_TG, /BTS123456/));

    await press(ADMIN_TG, `st:${id}:delivered`);
    assert.equal(await statusOf(id), 'delivered');
  });

  test('bekor qilish tasdiq so‘raydi va mahsulotni omborga qaytaradi', async () => {
    const before = await stock42();
    const id = await newOrder('pickup');
    assert.equal(await stock42(), before - 1);

    await press(ADMIN_TG, `cx:${id}`);
    assert.equal(await statusOf(id), 'new'); // hali bekor qilinmadi — tasdiq so'raldi
    const ask = calls.findLast((c) => c.method === 'editMessageReplyMarkup')!;
    assert.equal(ask.payload.reply_markup.inline_keyboard[0][0].callback_data, `st:${id}:cancelled`);

    await press(ADMIN_TG, `st:${id}:cancelled`);
    assert.equal(await statusOf(id), 'cancelled');
    assert.equal(await stock42(), before);
    await waitFor(() => sentTo(CUSTOMER_TG, /Bekor qilindi/));
  });

  test('olib ketish: tayyor bo‘lganda mijozga do‘kon haqida xabar', async () => {
    const id = await newOrder('pickup');
    for (const s of ['confirmed', 'preparing', 'ready']) await press(ADMIN_TG, `st:${id}:${s}`);
    assert.equal(await statusOf(id), 'ready');
    await waitFor(() => sentTo(CUSTOMER_TG, /Yunusobod do‘konidan olib ketishingiz/));
    await press(ADMIN_TG, `st:${id}:received`);
    assert.equal(await statusOf(id), 'received');
  });
});
