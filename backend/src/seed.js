// بيعمل حساب الأدمن بس (من غير أي بيانات تجريبية). آمن تشغّليه أكتر من مرة.
//   npm run seed
// بيانات الأدمن من .env:  ADMIN_EMAIL · ADMIN_PASSWORD · ADMIN_FIRST_NAME · ADMIN_LAST_NAME
import bcrypt from 'bcryptjs';
import { pool, query } from './config/db.js';

export async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@diyar.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Diyar@12345';
  const first = process.env.ADMIN_FIRST_NAME || 'روان';
  const last = process.env.ADMIN_LAST_NAME || 'أحمد';
  const hash = await bcrypt.hash(password, 10);
  await query(
    `INSERT INTO users (first_name,last_name,email,password_hash,role,status,email_verified)
     VALUES (?,?,?,?, 'admin','active',1)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin', status = 'active', email_verified = 1`,
    [first, last, email, hash],
  );
  console.log(`✅ حساب الأدمن جاهز → ${email}`);
  if (!process.env.ADMIN_PASSWORD) console.warn('⚠️  ADMIN_PASSWORD مش متظبط في .env، اتستخدم الباسورد الافتراضي. غيّريه قبل النشر.');
  return email;
}

// يتشغّل مباشرة بـ npm run seed (مش لما reset.js يستورده)
if (import.meta.url === new URL(process.argv[1], 'file://').href || process.argv[1]?.endsWith('seed.js')) {
  try { await ensureAdmin(); } finally { await pool.end(); }
}
