// MEDIUM Telegram bot:
//  • /start — do'konni ochish tugmasi
//  • yangi buyurtma → adminlar guruhiga kartochka va boshqaruv tugmalari
//  • holat o'zgarsa → mijozga xabar, guruhdagi kartochka yangilanadi
import { createHash } from 'node:crypto';
import { Bot, GrammyError, InlineKeyboard, type Context } from 'grammy';
import type { BotFullInfo } from 'grammy/types';
import { prisma } from '../db.js';
import { env } from '../env.js';
import { events } from '../events.js';
import { changeOrderStatus, StatusError } from '../services/orderStatus.js';
import { adminKeyboard, adminOrderText, esc, TRACK_PROMPT, TRACK_PROMPT_RE, type FullOrder } from './format.js';
import { STATUS, T, type Lang } from './texts.js';

const loadOrder = (id: number) =>
  prisma.order.findUnique({ where: { id }, include: { items: true, user: true } }) as Promise<FullOrder | null>;

const langOf = (code?: string | null): Lang => (code?.startsWith('ru') ? 'ru' : 'uz');

async function isAdmin(telegramId: number) {
  if (env.adminIds.includes(String(telegramId))) return true;
  const u = await prisma.user.findUnique({ where: { telegramId: BigInt(telegramId) } });
  return u?.role === 'ADMIN';
}

async function adminUserId(telegramId: number) {
  return (await prisma.user.findUnique({ where: { telegramId: BigInt(telegramId) } }))?.id;
}

function shopKeyboard(lang: Lang, path = '') {
  return env.webappUrl ? new InlineKeyboard().webApp(path ? T.viewOrder[lang] : T.openShop[lang], env.webappUrl + path) : undefined;
}

export function createBot(token: string, botInfo?: BotFullInfo) {
  const bot = new Bot(token, botInfo ? { botInfo } : {});

  // ---------- Mijoz uchun ----------
  bot.command('start', async (ctx) => {
    if (ctx.chat.type !== 'private') return;
    const lang = langOf(ctx.from?.language_code);
    await ctx.reply(T.welcome[lang], { parse_mode: 'HTML', reply_markup: shopKeyboard(lang) });
  });

  // Sozlash uchun: guruh ID'sini bilish
  bot.command('chatid', (ctx) => ctx.reply(`Chat ID: <code>${ctx.chat.id}</code>`, { parse_mode: 'HTML' }));

  // ---------- Admin tugmalari ----------
  const guard = async (ctx: Context) => {
    if (await isAdmin(ctx.from!.id)) return true;
    await ctx.answerCallbackQuery({ text: 'Bu tugma faqat adminlar uchun', show_alert: true });
    return false;
  };

  const apply = async (ctx: Context, id: number, status: Parameters<typeof changeOrderStatus>[1], trackNumber?: string) => {
    try {
      await changeOrderStatus(id, status, { byUserId: await adminUserId(ctx.from!.id), trackNumber });
      return true;
    } catch (e) {
      if (e instanceof StatusError) {
        const text = e.code === 'BAD_TRANSITION' ? 'Bu holatni hozir tanlab bo‘lmaydi (ehtimol boshqa admin o‘zgartirgan)' : 'Buyurtma topilmadi';
        if (ctx.callbackQuery) await ctx.answerCallbackQuery({ text, show_alert: true });
        else await ctx.reply(text);
        return false;
      }
      throw e;
    }
  };

  bot.callbackQuery(/^st:(\d+):(\w+)$/, async (ctx) => {
    if (!(await guard(ctx))) return;
    const [, id, status] = ctx.match;
    if (await apply(ctx, Number(id), status as never)) await ctx.answerCallbackQuery({ text: 'Saqlandi ✔' });
  });

  // Bekor qilishni tasdiqlatamiz — tasodifan bosib yuborilmasin
  bot.callbackQuery(/^cx:(\d+)$/, async (ctx) => {
    if (!(await guard(ctx))) return;
    const id = Number(ctx.match[1]);
    await ctx.answerCallbackQuery();
    await ctx.editMessageReplyMarkup({
      reply_markup: new InlineKeyboard().text('Ha, bekor qilinsin', `st:${id}:cancelled`).text('Yo‘q', `kb:${id}`),
    });
  });

  bot.callbackQuery(/^kb:(\d+)$/, async (ctx) => {
    const o = await loadOrder(Number(ctx.match[1]));
    await ctx.answerCallbackQuery();
    if (o) await ctx.editMessageReplyMarkup({ reply_markup: adminKeyboard(o) });
  });

  bot.callbackQuery(/^trk:(\d+)$/, async (ctx) => {
    if (!(await guard(ctx))) return;
    await ctx.answerCallbackQuery();
    await ctx.reply(TRACK_PROMPT(Number(ctx.match[1])), { reply_markup: { force_reply: true, selective: true } });
  });

  // Trek raqami — bot so'rovi xabariga javob
  bot.on('message:text', async (ctx, next) => {
    const replied = ctx.message.reply_to_message;
    const m = replied?.from?.id === ctx.me.id ? replied.text?.match(TRACK_PROMPT_RE) : null;
    if (!m) return next();
    if (!(await isAdmin(ctx.from.id))) return;
    const id = Number(m[1]);
    const track = ctx.message.text.trim();
    if (await apply(ctx, id, 'shipped', track === '-' ? undefined : track.slice(0, 64))) {
      await ctx.reply(`✔ № ${id} — BTS’ga topshirildi${track !== '-' ? `, trek: <code>${esc(track)}</code>` : ''}`, { parse_mode: 'HTML' });
    }
  });

  bot.catch((err) => console.error('[bot]', err.error));
  return bot;
}

/** Server hodisalarini botga ulaydi */
export function attachBotEvents(bot: Bot) {
  const safe = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
    } catch (e) {
      // Masalan: mijoz botni bloklagan yoki hali /start bosmagan — buyurtmaga ta'sir qilmasin
      if (e instanceof GrammyError) console.warn('[bot]', e.description);
      else console.error('[bot]', e);
    }
  };

  events.onEvent('order.created', async ({ orderId }) => {
    const o = await loadOrder(orderId);
    if (!o) return;
    const lang = langOf(o.user.lang);

    if (env.adminChatId) {
      await safe(async () => {
        const msg = await bot.api.sendMessage(env.adminChatId, adminOrderText(o), { parse_mode: 'HTML', reply_markup: adminKeyboard(o) });
        await prisma.order.update({ where: { id: o.id }, data: { adminChatId: BigInt(msg.chat.id), adminMessageId: msg.message_id } });
      });
    }
    await safe(() =>
      bot.api.sendMessage(Number(o.user.telegramId), T.orderAccepted[lang](o.id), {
        parse_mode: 'HTML',
        reply_markup: shopKeyboard(lang, `/order/${o.id}`),
      }),
    );
  });

  events.onEvent('order.status', async ({ orderId }) => {
    const o = await loadOrder(orderId);
    if (!o) return;
    const lang = langOf(o.user.lang);

    // Guruhdagi kartochkani yangilash
    if (o.adminChatId && o.adminMessageId) {
      await safe(() =>
        bot.api.editMessageText(Number(o.adminChatId), o.adminMessageId!, adminOrderText(o), { parse_mode: 'HTML', reply_markup: adminKeyboard(o) }),
      );
    }

    // Mijozga xabar
    let text = T.statusChanged[lang](o.id, STATUS[o.status][lang]);
    if (o.status === 'shipped' && o.trackNumber) text += `\n${T.track[lang]}: <code>${esc(o.trackNumber)}</code>`;
    if (o.status === 'ready') text += `\n\n${T.pickupReady[lang]}`;
    await safe(() =>
      bot.api.sendMessage(Number(o.user.telegramId), text, { parse_mode: 'HTML', reply_markup: shopKeyboard(lang, `/order/${o.id}`) }),
    );
  });
}

export const WEBHOOK_PATH = '/telegram/webhook';
/** Webhook so'rovlari haqiqatan Telegram'dan kelganini tekshirish uchun maxfiy kalit (tokendan hosil qilinadi) */
export const webhookSecret = (token: string) => createHash('sha256').update('medium-webhook:' + token).digest('hex').slice(0, 48);

/** Botni yaratadi va buyurtma hodisalariga ulaydi (Telegram sozlamalarini o'zgartirmaydi) */
export async function createAppBot() {
  if (!env.botToken) return null;
  const bot = createBot(env.botToken);
  attachBotEvents(bot);
  await bot.init();
  return bot;
}

/** Telegram'dagi bot sozlamalari: "Do'kon" menyu tugmasi va buyruqlar ro'yxati */
export async function configureTelegram(bot: Bot) {
  if (env.webappUrl) {
    // Chat pastidagi "Do'kon" menyu tugmasi
    await bot.api
      .setChatMenuButton({ menu_button: { type: 'web_app', text: T.menuButton.uz, web_app: { url: env.webappUrl } } })
      .catch((e) => console.warn('[bot] menu button', e.description ?? e));
  }
  await bot.api.setMyCommands([{ command: 'start', description: 'Do‘konni ochish / Открыть магазин' }]).catch(() => {});
}

/** Botni tayyorlaydi (hali ishga tushirmaydi) */
export async function setupBot() {
  const bot = await createAppBot();
  if (bot) await configureTelegram(bot);
  return bot;
}

/**
 * Botni ishga tushiradi.
 *  • PUBLIC_URL (yoki Render'da RENDER_EXTERNAL_URL) bo'lsa — webhook: Telegram xabarlarni serverga o'zi yuboradi
 *    (bepul hostingda "uxlab qolgan" server shu so'rov bilan uyg'onadi).
 *  • Aks holda — long polling (kompyuterda sinash uchun).
 */
export async function launchBot(bot: Bot) {
  const allowed_updates = ['message', 'callback_query'] as const;
  if (env.publicUrl) {
    await bot.api.setWebhook(env.publicUrl + WEBHOOK_PATH, { secret_token: webhookSecret(env.botToken), allowed_updates: [...allowed_updates] });
    console.log(`[bot] @${bot.botInfo.username} webhook rejimida: ${env.publicUrl}${WEBHOOK_PATH}`);
  } else {
    await bot.api.deleteWebhook();
    bot.start({ allowed_updates: [...allowed_updates], onStart: (me) => console.log(`[bot] @${me.username} ishga tushdi (polling)`) });
  }
}
