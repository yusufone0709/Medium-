import type { FastifyReply, FastifyRequest } from 'fastify';
import type { User } from '@prisma/client';
import { prisma } from './db.js';
import { env } from './env.js';
import { verifyInitData, type TelegramUser } from './telegramAuth.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: User;
  }
}

async function upsertUser(tu: TelegramUser) {
  const isAdmin = env.adminIds.includes(String(tu.id));
  return prisma.user.upsert({
    where: { telegramId: BigInt(tu.id) },
    create: {
      telegramId: BigInt(tu.id),
      firstName: tu.first_name,
      lastName: tu.last_name,
      username: tu.username,
      lang: tu.language_code?.startsWith('ru') ? 'ru' : 'uz',
      role: isAdmin ? 'ADMIN' : 'CUSTOMER',
    },
    update: {
      firstName: tu.first_name,
      lastName: tu.last_name,
      username: tu.username,
      ...(isAdmin ? { role: 'ADMIN' as const } : {}),
    },
  });
}

/** Foydalanuvchini aniqlaydi: "Authorization: tma <initData>" sarlavhasi orqali */
export async function identify(req: FastifyRequest) {
  const header = req.headers.authorization ?? '';
  if (header.startsWith('tma ')) {
    const tu = verifyInitData(header.slice(4), env.botToken);
    if (tu) req.user = await upsertUser(tu);
    return;
  }
  const devId = req.headers['x-dev-user-id'];
  if (env.devAuth && typeof devId === 'string' && /^\d+$/.test(devId)) {
    req.user = await upsertUser({ id: Number(devId), first_name: 'Test' });
  }
}

export async function requireUser(req: FastifyRequest, reply: FastifyReply) {
  await identify(req);
  if (!req.user) return reply.code(401).send({ error: 'UNAUTHORIZED' });
}

export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  await identify(req);
  if (!req.user) return reply.code(401).send({ error: 'UNAUTHORIZED' });
  if (req.user.role !== 'ADMIN') return reply.code(403).send({ error: 'FORBIDDEN' });
}
