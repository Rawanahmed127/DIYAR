import 'dotenv/config';
import app from './app.js';
import { pool } from './config/db.js';

const port = Number(process.env.PORT || 5000);
if (!process.env.JWT_SECRET) { console.error('❌ JWT_SECRET مش موجود في .env'); process.exit(1); }

try {
  const c = await pool.getConnection();
  await c.ping();
  c.release();
  console.log(`✅ MySQL connected → ${process.env.DB_NAME}@${process.env.DB_HOST}`);
  const [[counts]] = await pool.query('SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM properties) AS properties');
  console.log(`📊 محتوى القاعدة دلوقتي: ${counts.users} مستخدم · ${counts.properties} عقار`);
} catch (e) {
  console.error('❌ فشل الاتصال بـ MySQL:', e.message);
  console.error('   راجعي بيانات .env (DB_USER / DB_PASSWORD / DB_NAME) وإن الـ schema اتنفذ في Workbench.');
  process.exit(1);
}
app.listen(port, () => console.log(`🚀 Diyar API running on http://localhost:${port}/api/health`));
