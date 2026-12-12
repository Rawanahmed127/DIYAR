// بيمسح كل البيانات (مستخدمين، عقارات، صور، جلسات، رسائل...) ويسيب حساب الأدمن بس.
//   npm run reset -- --yes
import fs from 'node:fs';
import path from 'node:path';
import { pool, query } from './config/db.js';
import { UPLOAD_DIR } from './utils/images.js';
import { ensureAdmin } from './seed.js';

if (!process.argv.includes('--yes')) {
  console.error('⚠️  ده هيمسح كل بيانات قاعدة "' + (process.env.DB_NAME || 'diyar') + '" نهائيًا.\n   لو متأكدة شغّلي:  npm run reset -- --yes');
  process.exit(1);
}

const TABLES = ['contact_messages', 'reports', 'saved_searches', 'notifications', 'inquiry_messages', 'inquiries',
  'viewings', 'favorites', 'property_images', 'properties', 'sessions', 'email_codes', 'users'];

try {
  await query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of TABLES) await query(`TRUNCATE TABLE \`${t}\``); // TRUNCATE بيرجّع العدّاد (AUTO_INCREMENT) لـ 1
  await query('SET FOREIGN_KEY_CHECKS = 1');
  console.log(`🧹 اتمسحت ${TABLES.length} جدول`);

  let removed = 0;
  if (fs.existsSync(UPLOAD_DIR)) {
    for (const f of fs.readdirSync(UPLOAD_DIR)) {
      if (f === '.gitkeep') continue;
      fs.rmSync(path.join(UPLOAD_DIR, f), { recursive: true, force: true });
      removed++;
    }
  }
  console.log(`🖼️  اتمسح ${removed} ملف من uploads/`);

  await ensureAdmin();
} finally {
  await pool.end();
}
