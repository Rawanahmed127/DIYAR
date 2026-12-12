import { Router } from 'express';
import { one, query } from '../config/db.js';
import { bad, emailOk, notFound, str, wrap } from '../utils/http.js';
import { optionalAuth, requireRole } from '../middleware/auth.js';
import { notify } from '../utils/notify.js';

const r = Router();

// أي زائر/مشتري يبعت استفسار عن عقار
r.post('/properties/:propertyId', optionalAuth, wrap(async (req, res) => {
  const p = await one(`SELECT id, title, owner_id FROM properties WHERE id = ? AND status='active'`, [req.params.propertyId]);
  if (!p) throw notFound('العقار غير موجود');
  const name = str(req.body.name || req.user?.first_name, 120);
  const email = str(req.body.email || req.user?.email, 190);
  const message = str(req.body.message, 3000);
  if (!name || !emailOk(email) || message.length < 5) throw bad('الاسم والبريد والرسالة مطلوبين');
  const ins = await query('INSERT INTO inquiries (property_id, buyer_id, from_name, from_email) VALUES (?,?,?,?)', [p.id, req.user?.id || null, name, email]);
  await query(`INSERT INTO inquiry_messages (inquiry_id, sender, body) VALUES (?, 'buyer', ?)`, [ins.insertId, message]);
  await notify(p.owner_id, { type: 'message', title: 'استفسار جديد', body: `${name} أرسل استفسارًا عن ${p.title}.`, link: '/inbox' });
  res.status(201).json({ ok: true, id: ins.insertId });
}));

// صندوق وارد البائع
r.use(requireRole('owner'));
r.get('/', wrap(async (req, res) => {
  const rows = await query(
    `SELECT i.id, i.property_id AS propertyId, p.title AS propertyTitle, i.from_name AS \`from\`, i.from_email AS email, i.owner_read AS \`read\`, i.created_at AS time,
            p.price, p.deal, CONCAT(p.district, '، ', p.city) AS location,
            (SELECT url FROM property_images WHERE property_id = p.id ORDER BY position LIMIT 1) AS image
     FROM inquiries i JOIN properties p ON p.id = i.property_id WHERE p.owner_id = ? ORDER BY i.id DESC`, [req.user.id]);
  const ids = rows.map((x) => x.id);
  const msgs = ids.length ? await query('SELECT id, inquiry_id, sender, body AS text, created_at AS time FROM inquiry_messages WHERE inquiry_id IN (?) ORDER BY id', [ids]) : [];
  res.json(rows.map((x) => ({ ...x, read: !!x.read, messages: msgs.filter((m) => m.inquiry_id === x.id).map((m) => ({ id: m.id, sender: m.sender === 'owner' ? 'me' : 'them', text: m.text, time: m.time })) })));
}));

const mine = (id, uid) => one('SELECT i.*, p.title FROM inquiries i JOIN properties p ON p.id = i.property_id WHERE i.id = ? AND p.owner_id = ?', [id, uid]);

r.patch('/:id/read', wrap(async (req, res) => {
  if (!(await mine(req.params.id, req.user.id))) throw notFound('الاستفسار غير موجود');
  await query('UPDATE inquiries SET owner_read = 1 WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

r.post('/:id/reply', wrap(async (req, res) => {
  const inq = await mine(req.params.id, req.user.id);
  if (!inq) throw notFound('الاستفسار غير موجود');
  const text = str(req.body.text, 3000);
  if (!text) throw bad('اكتبي الرد');
  await query(`INSERT INTO inquiry_messages (inquiry_id, sender, body) VALUES (?, 'owner', ?)`, [inq.id, text]);
  await query('UPDATE inquiries SET owner_read = 1 WHERE id = ?', [inq.id]);
  if (inq.buyer_id) await notify(inq.buyer_id, { type: 'message', title: 'رد جديد على استفسارك', body: inq.title, link: '/notifications' });
  res.status(201).json({ ok: true });
}));

export default r;
