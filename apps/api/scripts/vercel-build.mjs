// Vercel'da yig'ish: Prisma klienti → TypeScript → bazaga migratsiyalar → boshlang'ich kategoriyalar → Telegram sozlamalari.
// Neon (Vercel Storage) bergan DATABASE_URL_UNPOOLED bo'lsa, migratsiyalar to'g'ridan-to'g'ri ulanish orqali bajariladi.
import 'dotenv/config';
import { execSync } from 'node:child_process';

const run = (cmd, extraEnv = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...extraEnv } });
const direct = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const hasDb = Boolean(process.env.DATABASE_URL);

run('npx prisma generate');
run('npx tsc -p tsconfig.json');
if (!hasDb) {
  console.warn('\n⚠️  DATABASE_URL hali yo‘q. Vercel → Storage → Neon bazani shu loyihaga ulang, keyin Redeploy.\n');
} else if (process.env.VERCEL_ENV === 'production' || !process.env.VERCEL_ENV) {
  run('npx prisma migrate deploy', { DATABASE_URL: direct });
  run('node dist/seed.js', { DATABASE_URL: direct });
  run('node dist/vercel-setup.js');
}
