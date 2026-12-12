import { Router } from 'express';
import { one, query } from '../config/db.js';
import { bad, notFound, str, wrap } from '../utils/http.js';
import { requireRole, requireAuth } from '../middleware/auth.js';
import { notify } from '../utils/notify.js';

// ---------------- المعاينات (مشتري) ----------------
export const viewings = Router();
const TIMES = ['10:00 ص', '11:00 ص', '12:00 م', '1:00 م', '3:00 م', '4:00 م', '5:00 م', '7:00 م'];
const VIEW_SQL = `SELECT v.id, v.property_id AS propertyId, p.title, CONCAT(p.district, '، ', p.city) AS location, v.view_date AS date, v.time_slot AS time,
  v.type, v.status, v.name, v.phone, v.notes, v.cancel_reason AS cancelReason,
  (SELECT url FROM property_images WHERE property_id = p.id ORDER BY position LIMIT 1) AS image
  FROM viewings v JOIN properties p ON p.id = v.property_id`;

viewings.get('/slots', wrap(async (req, res) => { // GET /api/viewings/slots?propertyId=1&date=2026-12-20
  const { propertyId, date } = req.query;
  const taken = propertyId && date
    ? (await query(`SELECT time_slot FROM viewings WHERE property_id = ? AND view_date = ? AND status IN ('pending','confirmed')`, [propertyId, date])).map((x) => x.time_slot)
    : [];
  res.json(TIMES.map((t) => ({ time: t, available: !taken.includes(t) })));
}));

viewings.use(requireRole('buyer'));
viewings.get('/', wrap(async (req, res) => res.json(await query(`${VIEW_SQL} WHERE v.user_id = ? ORDER BY v.view_date DESC, v.id DESC`, [req.user.id]))));

viewings.post('/', wrap(async (req, res) => {
  const { propertyId, date, time, type, name, phone, notes } = req.body;
  const p = await one(`SELECT id, title, owner_id FROM properties WHERE id = ? AND status = 'active'`, [propertyId]);
  if (!p) throw notFound('العقار غير موجود');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || new Date(date) < new Date(new Date().toDateString())) throw bad('اختاري تاريخ صحيح');
  if (!TIMES.includes(time)) throw bad('الموعد غير صحيح');
  if (!str(name) || !/^[0-9+\s-]{8,20}$/.test(phone || '')) throw bad('الاسم ورقم الموبايل مطلوبين');
  if (await one(`SELECT id FROM viewings WHERE property_id = ? AND view_date = ? AND time_slot = ? AND status IN ('pending','confirmed')`, [p.id, date, time]))
    throw bad('الموعد ده اتحجز، اختاري موعد تاني');
  const ins = await query('INSERT INTO viewings (property_id,user_id,view_date,time_slot,type,name,phone,notes) VALUES (?,?,?,?,?,?,?,?)',
    [p.id, req.user.id, date, time, type === 'video' ? 'video' : 'in-person', str(name, 120), str(phone, 30), str(notes, 500) || null]);
  await notify(req.user.id, { type: 'viewing', title: 'تم إرسال طلب المعاينة', body: 'طلبك وصل للمالك وهيتم الرد عليك قريبًا.', link: '/my-viewings' });
  await notify(p.owner_id, { type: 'viewing', title: 'طلب معاينة جديد', body: `${str(name)} طلب معاينة لـ ${p.title}`, link: '/owner' });
  res.status(201).json({ ok: true, id: ins.insertId });
}));

viewings.patch('/:id/cancel', wrap(async (req, res) => {
  const v = await one('SELECT * FROM viewings WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!v) throw notFound('المعاينة غير موجودة');
  if (!['pending', 'confirmed'].includes(v.status)) throw bad('مينفعش إلغاء المعاينة دي');
  await query(`UPDATE viewings SET status = 'cancelled', cancel_reason = ? WHERE id = ?`, [str(req.body.reason, 255) || null, v.id]);
  await notify(req.user.id, { type: 'viewing', title: 'تم إلغاء المعاينة', body: 'تم إلغاء موعد المعاينة بنجاح.', link: '/my-viewings' });
  res.json({ ok: true });
}));

// ---------------- التنبيهات ----------------
export const notifications = Router();
notifications.use(requireAuth);
notifications.get('/', wrap(async (req, res) => {
  const items = await query('SELECT id, type, title, body, link, is_read AS `read`, created_at AS createdAt FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 100', [req.user.id]);
  res.json({ unread: items.filter((n) => !n.read).length, items: items.map((n) => ({ ...n, read: !!n.read })) });
}));
notifications.patch('/read-all', wrap(async (req, res) => { await query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]); res.json({ ok: true }); }));
notifications.patch('/:id/read', wrap(async (req, res) => { await query('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]); res.json({ ok: true }); }));
notifications.delete('/', wrap(async (req, res) => { await query('DELETE FROM notifications WHERE user_id = ?', [req.user.id]); res.json({ ok: true }); }));
notifications.delete('/:id', wrap(async (req, res) => { await query('DELETE FROM notifications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]); res.json({ ok: true }); }));

// ---------------- البحث المحفوظ ----------------
export const savedSearches = Router();
savedSearches.use(requireRole('buyer'));
const parse = (s) => ({ ...s, alerts: !!s.alerts, filters: typeof s.filters === 'string' ? JSON.parse(s.filters) : s.filters });
savedSearches.get('/', wrap(async (req, res) => res.json((await query('SELECT * FROM saved_searches WHERE user_id = ? ORDER BY id DESC', [req.user.id])).map(parse))));
savedSearches.post('/', wrap(async (req, res) => {
  const title = str(req.body.title, 150);
  if (!title || typeof req.body.filters !== 'object') throw bad('العنوان والفلاتر مطلوبين');
  const ins = await query('INSERT INTO saved_searches (user_id,title,filters,alerts) VALUES (?,?,?,?)', [req.user.id, title, JSON.stringify(req.body.filters), req.body.alerts === false ? 0 : 1]);
  res.status(201).json({ ok: true, id: ins.insertId });
}));
savedSearches.patch('/:id/alerts', wrap(async (req, res) => { await query('UPDATE saved_searches SET alerts = NOT alerts WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]); res.json({ ok: true }); }));
savedSearches.delete('/:id', wrap(async (req, res) => { await query('DELETE FROM saved_searches WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]); res.json({ ok: true }); }));
