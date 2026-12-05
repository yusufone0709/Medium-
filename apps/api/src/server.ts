import { buildApp } from './app.js';
import { env } from './env.js';

const app = await buildApp();
if (env.devAuth) app.log.warn('DEV_AUTH yoqilgan — faqat kompyuterda sinash uchun!');
if (!env.botToken) app.log.warn('BOT_TOKEN berilmagan — Telegram orqali kirish ishlamaydi');
await app.listen({ port: env.port, host: '0.0.0.0' });
