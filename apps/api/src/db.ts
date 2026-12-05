import { PrismaClient } from '@prisma/client';

// Neon'ning "pooled" ulanishi (manzilida "-pooler") PgBouncer orqali ishlaydi — Prisma'ga buni aytamiz.
const url = process.env.DATABASE_URL;
const pooled = url && url.includes('-pooler.') && !/[?&]pgbouncer=/.test(url) ? url + (url.includes('?') ? '&' : '?') + 'pgbouncer=true' : undefined;

export const prisma = pooled ? new PrismaClient({ datasourceUrl: pooled }) : new PrismaClient();
