// Rasmlarni saqlash: ma'lumotlar bazasida (Image jadvali).
// Bepul hostinglarda server diski vaqtinchalik — bazada saqlash rasmlar yo'qolmasligini kafolatlaydi.
// Do'kon hajmida (bir necha ming rasm, har biri ~100–200 KB) bu yetarli.
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { prisma } from '../db.js';

/** Rasmni tekshiradi, 1400px gacha kichraytiradi, WebP qilib saqlaydi va URL qaytaradi */
export async function saveImage(buf: Buffer): Promise<string> {
  const meta = await sharp(buf).metadata().catch(() => null);
  if (!meta?.format || !['jpeg', 'png', 'webp', 'heif', 'avif', 'gif'].includes(meta.format)) {
    throw Object.assign(new Error('BAD_IMAGE'), { statusCode: 400 });
  }
  const out = await sharp(buf).rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  const id = randomUUID();
  await prisma.image.create({ data: { id, data: out, mime: 'image/webp' } });
  return `/uploads/${id}.webp`;
}

export async function loadImage(file: string) {
  const id = file.replace(/\.webp$/, '');
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  return prisma.image.findUnique({ where: { id } });
}
