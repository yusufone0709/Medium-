// Vercel'da yig'ish (build) vaqtida bir marta ishlaydi: Telegram'ga webhook manzili,
// "Do'kon" menyu tugmasi va buyruqlarni o'rnatadi. Faqat asosiy (production) yig'ishda.
import { configureTelegram, createAppBot, launchBot } from './bot/index.js';
import { env } from './env.js';

if (!env.publicUrl) {
  console.log('[setup] production emas — Telegram sozlamalari o‘zgartirilmadi');
} else {
  const bot = await createAppBot().catch((e) => {
    console.warn('[setup] bot ishga tushmadi (BOT_TOKEN to‘g‘rimi?):', e?.description ?? e);
    return null;
  });
  if (!bot) console.warn('[setup] BOT_TOKEN yo‘q yoki noto‘g‘ri — bot hali ulanmagan');
  else {
    await configureTelegram(bot);
    await launchBot(bot); // publicUrl bor — faqat webhook o'rnatadi
  }
}
process.exit(0);
