import 'dotenv/config';

const list = (v?: string) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean);

/** Sozlamalar har safar process.env'dan o'qiladi */
export const env = {
  get port() { return Number(process.env.PORT ?? 3000); },
  get botToken() { return process.env.BOT_TOKEN ?? ''; },
  get adminIds() { return list(process.env.ADMIN_IDS); },
  /** Buyurtmalar keladigan Telegram guruh ID'si (masalan -1001234567890) */
  get adminChatId() { return process.env.ADMIN_CHAT_ID ?? ''; },
  /** Mini App manzili (https://...), bot tugmalari uchun */
  get webappUrl() { return (process.env.WEBAPP_URL ?? '').replace(/\/$/, ''); },
  /** Serverning ochiq manzili (https://...). Berilsa bot webhook rejimida ishlaydi. Render, Railway va Vercel o'zi beradi. */
  get publicUrl() {
    const vercel = process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const railway = process.env.RAILWAY_PUBLIC_DOMAIN;
    const host = vercel || railway;
    return (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || (host ? `https://${host}` : '')).replace(/\/$/, '');
  },
  get corsOrigins() { return list(process.env.CORS_ORIGINS); },
  /** Telegram'siz sinov rejimi. Ishlab chiqarishda (production) hech qachon yoqilmaydi. */
  get devAuth() { return process.env.DEV_AUTH === '1' && process.env.NODE_ENV !== 'production'; },
};
