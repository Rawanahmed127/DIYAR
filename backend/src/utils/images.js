import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { bad } from './http.js';

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png' };
const MAX = 10 * 1024 * 1024;

// بيقبل: لينك http(s) / مسار /uploads/... / أو data:image/...;base64 (زي ما الفرونت بيبعت)
export function saveImage(src) {
  if (typeof src !== 'string' || !src) throw bad('صورة غير صالحة');
  if (/^https?:\/\//.test(src) || src.startsWith('/uploads/')) return src;
  const m = /^data:(image\/(?:jpeg|png));base64,(.+)$/.exec(src);
  if (!m) throw bad('الصور لازم تكون JPG أو PNG');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > MAX) throw bad('حجم الصورة أكبر من 10 ميجابايت');
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomUUID()}.${EXT[m[1]]}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return `/uploads/${name}`;
}
