// Rasmlarni saqlash. Hozir — server diskida (uploads/ papkasi).
// Keyinchalik Cloudflare R2 / S3 ga o'tkazish uchun faqat shu fayl o'zgaradi.
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? 'uploads');

/** Rasmni tekshiradi, 1400px gacha kichraytiradi, WebP qilib saqlaydi va URL qaytaradi */
export async function saveImage(buf: Buffer): Promise<string> {
  const meta = await sharp(buf).metadata().catch(() => null);
  if (!meta?.format || !['jpeg', 'png', 'webp', 'heif', 'avif', 'gif'].includes(meta.format)) {
    throw Object.assign(new Error('BAD_IMAGE'), { statusCode: 400 });
  }
  const out = await sharp(buf).rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.webp`;
  await writeFile(path.join(UPLOAD_DIR, name), out);
  return `/uploads/${name}`;
}
