import 'dotenv/config';

const list = (v?: string) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean);

/** Sozlamalar har safar process.env'dan o'qiladi */
export const env = {
  get port() { return Number(process.env.PORT ?? 3000); },
  get botToken() { return process.env.BOT_TOKEN ?? ''; },
  get adminIds() { return list(process.env.ADMIN_IDS); },
  get corsOrigins() { return list(process.env.CORS_ORIGINS); },
  /** Telegram'siz sinov rejimi. Ishlab chiqarishda (production) hech qachon yoqilmaydi. */
  get devAuth() { return process.env.DEV_AUTH === '1' && process.env.NODE_ENV !== 'production'; },
};
