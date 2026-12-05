import { buildApp } from './app.js';
import { launchBot, setupBot } from './bot/index.js';
import { env } from './env.js';

const bot = await setupBot().catch((e) => {
  console.error('[bot] ishga tushmadi:', e?.description ?? e);
  return null;
});
const app = await buildApp({ bot });
if (env.devAuth) app.log.warn('DEV_AUTH yoqilgan — faqat kompyuterda sinash uchun!');
if (!env.botToken) app.log.warn('BOT_TOKEN berilmagan — bot va Telegram orqali kirish ishlamaydi');
if (env.botToken && !env.adminChatId) app.log.warn('ADMIN_CHAT_ID berilmagan — buyurtmalar guruhga yuborilmaydi');

await app.listen({ port: env.port, host: '0.0.0.0' });
if (bot) await launchBot(bot).catch((e) => console.error('[bot] launch:', e?.description ?? e));

const stop = async () => {
  if (bot && !env.publicUrl) await bot.stop();
  await app.close();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
