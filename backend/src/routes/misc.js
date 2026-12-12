import { Router } from 'express';
import { query } from '../config/db.js';
import { bad, emailOk, str, wrap } from '../utils/http.js';
import { optionalAuth } from '../middleware/auth.js';

const r = Router();

r.post('/contact', wrap(async (req, res) => {
  const name = str(req.body.name, 120), email = str(req.body.email, 190), message = str(req.body.message, 5000);
  if (!name || !emailOk(email) || message.length < 5) throw bad('الاسم والبريد والرسالة مطلوبين');
  await query('INSERT INTO contact_messages (name,email,subject,message) VALUES (?,?,?,?)', [name, email, str(req.body.subject, 190) || null, message]);
  res.status(201).json({ ok: true });
}));

r.post('/reports', optionalAuth, wrap(async (req, res) => {
  const reason = str(req.body.reason, 190);
  if (!reason) throw bad('سبب البلاغ مطلوب');
  const pid = Number(req.body.propertyId || req.body.property) || null;
  await query('INSERT INTO reports (property_id, reporter_id, reason, details) VALUES (?,?,?,?)', [pid, req.user?.id || null, reason, str(req.body.details, 3000) || null]);
  res.status(201).json({ ok: true });
}));

// صفحة الوكلاء: البائعين المعتمدين + عدد إعلاناتهم
r.get('/agents', wrap(async (_req, res) => {
  res.json(await query(
    `SELECT u.id, CONCAT(u.first_name,' ',u.last_name) AS name,
       COALESCE(u.city, (SELECT p.city FROM properties p WHERE p.owner_id = u.id AND p.status = 'active' GROUP BY p.city ORDER BY COUNT(*) DESC LIMIT 1)) AS city,
       (SELECT CASE COUNT(DISTINCT p.deal) WHEN 2 THEN 'بيع وإيجار' ELSE IF(MAX(p.deal) = 'rent', 'إيجار', 'بيع') END FROM properties p WHERE p.owner_id = u.id AND p.status = 'active') AS focus,
       TIMESTAMPDIFF(YEAR, u.created_at, NOW()) AS years,
       (SELECT COUNT(*) FROM properties p WHERE p.owner_id = u.id AND p.status = 'active') AS listings
     FROM users u WHERE u.role = 'owner' AND u.status = 'active'
     HAVING listings > 0 ORDER BY listings DESC LIMIT 50`));
}));

r.get('/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

export default r;
