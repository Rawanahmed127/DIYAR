import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { one, query } from '../config/db.js';
import { bad, str, strongPassword, wrap } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';
import { userDto } from '../utils/mappers.js';

const r = Router();
r.use(requireAuth);

r.get('/', wrap(async (req, res) => {
  const id = req.user.id;
  const [favs, views, saved, props, inq] = await Promise.all([
    one('SELECT COUNT(*) n FROM favorites WHERE user_id = ?', [id]),
    one('SELECT COUNT(*) n FROM viewings WHERE user_id = ?', [id]),
    one('SELECT COUNT(*) n FROM saved_searches WHERE user_id = ?', [id]),
    one('SELECT COUNT(*) n FROM properties WHERE owner_id = ?', [id]),
    one('SELECT COUNT(*) n FROM inquiries i JOIN properties p ON p.id = i.property_id WHERE p.owner_id = ?', [id]),
  ]);
  res.json({
    user: { ...userDto(req.user), role: req.user.effectiveRole },
    stats: { favorites: favs.n, viewings: views.n, savedSearches: saved.n, listings: props.n, inquiries: inq.n },
  });
}));

r.put('/profile', wrap(async (req, res) => {
  const b = req.body;
  const first = str(b.firstName, 80);
  if (!first) throw bad('الاسم الأول مطلوب');
  await query('UPDATE users SET first_name=?, last_name=?, phone=?, city=?, language=? WHERE id=?',
    [first, str(b.lastName, 80), str(b.phone, 30) || null, str(b.city, 80) || null, str(b.language, 20) || 'العربية', req.user.id]);
  res.json({ ok: true, user: userDto(await one('SELECT * FROM users WHERE id = ?', [req.user.id])) });
}));

r.put('/password', wrap(async (req, res) => {
  const { current, password, confirm } = req.body;
  if (!(await bcrypt.compare(String(current || ''), req.user.password_hash))) throw bad('كلمة المرور الحالية غير صحيحة');
  if (!strongPassword(password)) throw bad('كلمة المرور لازم 8 أحرف على الأقل، مع حروف وأرقام');
  if (confirm !== undefined && confirm !== password) throw bad('كلمتا المرور غير متطابقتين');
  await query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(password, 10), req.user.id]);
  await query('UPDATE sessions SET revoked = 1 WHERE user_id = ? AND id <> ?', [req.user.id, req.user.sid]);
  res.json({ ok: true });
}));

r.get('/sessions', wrap(async (req, res) => {
  const rows = await query('SELECT id, device, ip, created_at, last_active FROM sessions WHERE user_id = ? AND revoked = 0 ORDER BY last_active DESC', [req.user.id]);
  res.json(rows.map((s) => ({ ...s, current: s.id === req.user.sid })));
}));
r.delete('/sessions/:id', wrap(async (req, res) => {
  await query('UPDATE sessions SET revoked = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ ok: true, endedCurrent: req.params.id === req.user.sid });
}));
r.delete('/sessions', wrap(async (req, res) => { // إنهاء كل الأجهزة الأخرى
  await query('UPDATE sessions SET revoked = 1 WHERE user_id = ? AND id <> ?', [req.user.id, req.user.sid]);
  res.json({ ok: true });
}));

export default r;
