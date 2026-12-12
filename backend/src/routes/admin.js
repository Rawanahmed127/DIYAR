import { Router } from 'express';
import { one, query } from '../config/db.js';
import { bad, notFound, str, wrap } from '../utils/http.js';
import { requireRole } from '../middleware/auth.js';
import { ownerProperty, userDto } from '../utils/mappers.js';
import { withImages } from './properties.js';
import { notify } from '../utils/notify.js';

const r = Router();
r.use(requireRole('admin'));

const REVIEW_SQL = `SELECT p.*, CONCAT(u.first_name,' ',u.last_name) AS owner_name FROM properties p JOIN users u ON u.id = p.owner_id`;
const needsReview = `(p.status = 'pending' OR p.request_type IS NOT NULL)`;

r.get('/stats', wrap(async (_req, res) => {
  const [a, b, c, d, e] = await Promise.all([
    one('SELECT COUNT(*) n FROM users'),
    one(`SELECT COUNT(*) n FROM properties WHERE status = 'active'`),
    one(`SELECT COUNT(*) n FROM properties p WHERE ${needsReview}`),
    one(`SELECT COUNT(*) n FROM reports WHERE status = 'open'`),
    one(`SELECT COUNT(*) n FROM users WHERE role = 'owner' AND status = 'pending'`),
  ]);
  const weekly = await query(`SELECT DATEDIFF(CURDATE(), created_at) AS ago, COUNT(*) AS n FROM properties
    WHERE created_at >= CURDATE() - INTERVAL 6 DAY AND status <> 'draft' GROUP BY ago`);
  res.json({ weekly, users: a.n, activeListings: b.n, pendingReviews: c.n, openReports: d.n, pendingOwners: e.n });
}));

// كل الإعلانات (لتقرير الـ CSV)
r.get('/properties', wrap(async (_req, res) => {
  const rows = await query(`${REVIEW_SQL} ORDER BY p.id DESC LIMIT 5000`);
  res.json(rows.map((x) => ownerProperty(x)));
}));

// ---- طابور المراجعة ----
r.get('/reviews', wrap(async (_req, res) => {
  const rows = await query(`${REVIEW_SQL} WHERE ${needsReview} ORDER BY p.updated_at ASC`);
  res.json(await withImages(rows, ownerProperty));
}));
r.get('/reviews/:id', wrap(async (req, res) => {
  const row = await one(`${REVIEW_SQL} WHERE p.id = ?`, [req.params.id]);
  if (!row) throw notFound('الإعلان غير موجود');
  res.json((await withImages([row], ownerProperty))[0]);
}));

r.post('/reviews/:id/approve', wrap(async (req, res) => {
  const p = await one('SELECT * FROM properties WHERE id = ?', [req.params.id]);
  if (!p) throw notFound('الإعلان غير موجود');
  const kind = p.request_type || 'new';
  if (kind !== 'delete') {
    const o = await one('SELECT status FROM users WHERE id = ?', [p.owner_id]);
    if (o && o.status !== 'active') throw bad('حساب البائع لسه مش مفعّل. فعّليه الأول من المراجعة ← حسابات البائعين.');
  }
  if (kind === 'delete') {
    await query('DELETE FROM properties WHERE id = ?', [p.id]);
    await notify(p.owner_id, { type: 'system', title: 'تم حذف إعلانك', body: p.title, link: '/owner' });
    return res.json({ ok: true, deleted: true });
  }
  await query('UPDATE properties SET status = ?, request_type = NULL, decision_note = NULL, reject_reason = NULL, reject_note = NULL WHERE id = ?',
    [kind === 'deactivate' ? 'inactive' : 'active', p.id]);
  await notify(p.owner_id, { type: 'system', title: kind === 'deactivate' ? 'تم إيقاف إعلانك' : 'تمت الموافقة على إعلانك', body: p.title, link: '/owner' });
  res.json({ ok: true });
}));

r.post('/reviews/:id/reject', wrap(async (req, res) => {
  const reason = str(req.body.reason, 190); const note = str(req.body.note, 1000);
  if (!reason) throw bad('سبب الرفض مطلوب');
  const p = await one('SELECT * FROM properties WHERE id = ?', [req.params.id]);
  if (!p) throw notFound('الإعلان غير موجود');
  const kind = p.request_type || 'new';
  if (kind === 'new' || kind === 'edit') {
    await query(`UPDATE properties SET status='rejected', request_type=NULL, reject_reason=?, reject_note=? WHERE id=?`, [reason, note, p.id]);
  } else {
    await query('UPDATE properties SET request_type=NULL, decision_note=? WHERE id=?', [`${reason}: ${note}`, p.id]);
  }
  await notify(p.owner_id, { type: 'system', title: 'تم رفض طلبك', body: `${p.title} — ${reason}`, link: '/owner' });
  res.json({ ok: true });
}));

r.patch('/properties/:id/featured', wrap(async (req, res) => {
  await query('UPDATE properties SET featured = ? WHERE id = ?', [req.body.featured ? 1 : 0, req.params.id]);
  res.json({ ok: true });
}));

// ---- المستخدمين ----
r.get('/users', wrap(async (req, res) => {
  const where = []; const args = [];
  if (req.query.role) { where.push('role = ?'); args.push(req.query.role); }
  if (req.query.status) { where.push('status = ?'); args.push(req.query.status); }
  if (req.query.q) { where.push('(email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)'); const s = `%${req.query.q}%`; args.push(s, s, s); }
  const rows = await query(`SELECT * FROM users ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 500`, args);
  res.json(rows.map(userDto));
}));
r.patch('/users/:id/status', wrap(async (req, res) => {
  const status = req.body.status;
  if (!['active', 'suspended', 'pending'].includes(status)) throw bad('حالة غير صحيحة');
  const u = await one('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!u) throw notFound('المستخدم غير موجود');
  if (u.role === 'admin') throw bad('مينفعش تعدلي حساب أدمن');
  await query('UPDATE users SET status = ? WHERE id = ?', [status, u.id]);
  if (status === 'suspended') await query('UPDATE sessions SET revoked = 1 WHERE user_id = ?', [u.id]);
  if (u.role === 'owner' && u.status === 'pending' && status === 'active')
    await notify(u.id, { type: 'system', title: 'تمت الموافقة على حسابك كبائع', body: 'تقدري دلوقتي تنشري إعلاناتك.', link: '/owner' });
  res.json({ ok: true });
}));
r.delete('/users/:id', wrap(async (req, res) => {
  const u = await one('SELECT role FROM users WHERE id = ?', [req.params.id]);
  if (!u) throw notFound('المستخدم غير موجود');
  if (u.role === 'admin') throw bad('مينفعش تحذفي حساب أدمن');
  await query('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

// ---- البلاغات ----
r.get('/reports', wrap(async (_req, res) => {
  res.json(await query(
    `SELECT r.id, r.property_id AS propertyId, COALESCE(p.title, 'إعلان غير محدد') AS title, r.reason, r.details, r.status, r.created_at AS date
     FROM reports r LEFT JOIN properties p ON p.id = r.property_id ORDER BY r.created_at DESC LIMIT 500`));
}));
r.patch('/reports/:id', wrap(async (req, res) => {
  if (!['open', 'resolved', 'dismissed'].includes(req.body.status)) throw bad('حالة غير صحيحة');
  await query('UPDATE reports SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
  res.json({ ok: true });
}));

r.get('/contact-messages', wrap(async (_req, res) => res.json(await query('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 200'))));

export default r;
