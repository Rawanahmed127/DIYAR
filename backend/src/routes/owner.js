import { Router } from 'express';
import { one, query, pool } from '../config/db.js';
import { bad, notFound, str, wrap } from '../utils/http.js';
import { requireRole } from '../middleware/auth.js';
import { normDeal, normType, ownerProperty } from '../utils/mappers.js';
import { saveImage } from '../utils/images.js';
import { withImages } from './properties.js';
import { notify } from '../utils/notify.js';

const r = Router();
r.use(requireRole('owner'));

const LIST = `SELECT p.*, (SELECT COUNT(*) FROM inquiries i WHERE i.property_id = p.id) AS inquiries_count FROM properties p WHERE p.owner_id = ?`;

function clean(b, draft) {
  const deal = normDeal(b.deal) || 'sale';
  const type = normType(b.type) || 'apartment';
  const out = {
    title: str(b.title, 190), deal, type,
    city: str(b.city, 80), district: str(b.district, 120),
    condition: str(b.condition, 60) || 'جاهز للسكن',
    beds: Number(b.beds) || 1, baths: Number(b.baths) || 1, area: Number(b.area) || 0,
    furnished: str(b.furnished, 40) || 'غير مفروش',
    description: str(b.description, 5000),
    amenities: JSON.stringify(Array.isArray(b.amenities) ? b.amenities.map((a) => str(a, 40)).slice(0, 20) : []),
    price: Number(b.price) || 0,
    payment: str(b.payment, 60) || 'دفع نقدي', flex: str(b.flex, 60) || 'قابل للتفاوض',
  };
  const images = Array.isArray(b.images) ? b.images : [];
  if (!draft) {
    const e = {};
    if (out.title.length < 5) e.title = 'اكتب عنوانًا من 5 أحرف على الأقل';
    if (!(out.area > 0)) e.area = 'أدخل مساحة صحيحة';
    if (!(out.price > 0)) e.price = 'أدخل سعرًا صحيحًا';
    if (out.description.length < 20) e.description = 'الوصف 20 حرفًا على الأقل';
    if (!images.length) e.images = 'أضف صورة واحدة على الأقل';
    if (!out.city) e.city = 'المدينة مطلوبة';
    if (Object.keys(e).length) throw bad('راجع الحقول المطلوبة', { fields: e });
  }
  if (images.length > 12) throw bad('الحد الأقصى 12 صورة');
  return { out, images };
}

async function setImages(conn, id, images) {
  const urls = images.map(saveImage);
  await conn.query('DELETE FROM property_images WHERE property_id = ?', [id]);
  if (urls.length) await conn.query('INSERT INTO property_images (property_id, url, position) VALUES ?', [urls.map((u, i) => [id, u, i])]);
}

r.get('/properties', wrap(async (req, res) => {
  const rows = await query(`${LIST} ORDER BY p.updated_at DESC`, [req.user.id]);
  const items = await withImages(rows, ownerProperty);
  res.json({
    items,
    stats: {
      total: items.length,
      active: items.filter((x) => x.status === 'active').length,
      pending: items.filter((x) => x.status === 'pending' || x.request).length,
      views: items.reduce((t, x) => t + x.views, 0),
      inquiries: items.reduce((t, x) => t + x.inquiries, 0),
    },
  });
}));

r.get('/properties/:id', wrap(async (req, res) => {
  const row = await one(`${LIST} AND p.id = ?`, [req.user.id, req.params.id]);
  if (!row) throw notFound('العقار غير موجود');
  res.json((await withImages([row], ownerProperty))[0]);
}));

// إضافة عقار: ?draft=1 يحفظ كمسودة، غير كده يتبعت للمراجعة (pending + request=new)
r.post('/properties', wrap(async (req, res) => {
  const draft = req.query.draft === '1' || req.body.draft === true;
  const { out, images } = clean(req.body, draft);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [ins] = await conn.query('INSERT INTO properties SET ?', [{ ...out, owner_id: req.user.id, status: draft ? 'draft' : 'pending', request_type: draft ? null : 'new' }]);
    await setImages(conn, ins.insertId, images);
    await conn.commit();
    if (!draft) await notify(req.user.id, { type: 'system', title: 'إعلانك قيد المراجعة', body: 'فريق الإدارة بيراجع إعلانك وهيتم نشره بعد الموافقة.', link: '/owner' });
    res.status(201).json({ ok: true, id: ins.insertId, ref: `DAR-${ins.insertId}`, status: draft ? 'draft' : 'pending' });
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
}));

// تعديل: لو العقار منشور (active/inactive) → بيرجع pending بطلب edit لحد موافقة الأدمن
r.put('/properties/:id', wrap(async (req, res) => {
  const cur = await one('SELECT * FROM properties WHERE id = ? AND owner_id = ?', [req.params.id, req.user.id]);
  if (!cur) throw notFound('العقار غير موجود');
  const draft = req.query.draft === '1' || req.body.draft === true;
  const { out, images } = clean(req.body, draft);
  const published = ['active', 'inactive'].includes(cur.status);
  // المسودة مسموحة بس للإعلان اللي لسه متنشرش، وإلا التعديل هيظهر على الموقع من غير موافقة
  if (draft && !['draft', 'rejected'].includes(cur.status)) throw bad('مينفعش تحفظي مسودة على إعلان منشور أو قيد المراجعة');
  const next = draft ? { status: cur.status === 'draft' ? 'draft' : cur.status, request_type: cur.request_type }
    : { status: 'pending', request_type: published ? 'edit' : 'new' };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('UPDATE properties SET ?, decision_note = NULL, reject_reason = NULL, reject_note = NULL WHERE id = ?', [{ ...out, ...next }, cur.id]);
    if (images.length || !draft) await setImages(conn, cur.id, images);
    await conn.commit();
    res.json({ ok: true, id: cur.id, status: next.status, request: next.request_type });
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
}));

// طلب (حذف / إيقاف / تفعيل) على إعلان منشور — بيفضل معلّق لحد الأدمن
r.post('/properties/:id/request', wrap(async (req, res) => {
  const type = req.body.type;
  if (!['delete', 'deactivate', 'activate'].includes(type)) throw bad('نوع الطلب غير صحيح');
  const cur = await one('SELECT * FROM properties WHERE id = ? AND owner_id = ?', [req.params.id, req.user.id]);
  if (!cur) throw notFound('العقار غير موجود');
  if (['draft', 'rejected'].includes(cur.status) && type === 'delete') { // مفيش داعي لموافقة
    await query('DELETE FROM properties WHERE id = ?', [cur.id]);
    return res.json({ ok: true, deleted: true });
  }
  if (type === 'deactivate' && cur.status !== 'active') throw bad('الإعلان مش نشط');
  if (type === 'activate' && cur.status !== 'inactive') throw bad('الإعلان مش موقوف');
  await query('UPDATE properties SET request_type = ?, decision_note = NULL WHERE id = ?', [type, cur.id]);
  res.json({ ok: true, request: type });
}));

r.delete('/properties/:id', wrap(async (req, res) => {
  const cur = await one('SELECT status FROM properties WHERE id = ? AND owner_id = ?', [req.params.id, req.user.id]);
  if (!cur) throw notFound('العقار غير موجود');
  if (['draft', 'rejected'].includes(cur.status)) {
    await query('DELETE FROM properties WHERE id = ?', [req.params.id]);
    return res.json({ ok: true, deleted: true });
  }
  await query(`UPDATE properties SET request_type = 'delete', decision_note = NULL WHERE id = ?`, [req.params.id]);
  res.json({ ok: true, request: 'delete' });
}));

// معاينات عقارات البائع
r.get('/viewings', wrap(async (req, res) => {
  res.json(await query(
    `SELECT v.id, v.property_id AS propertyId, p.title, v.view_date AS date, v.time_slot AS time, v.type, v.status, v.name, v.phone, v.notes
     FROM viewings v JOIN properties p ON p.id = v.property_id WHERE p.owner_id = ? ORDER BY v.view_date DESC`, [req.user.id]));
}));
r.patch('/viewings/:id', wrap(async (req, res) => {
  const status = req.body.status;
  if (!['confirmed', 'cancelled', 'done'].includes(status)) throw bad('حالة غير صحيحة');
  const v = await one('SELECT v.*, p.title FROM viewings v JOIN properties p ON p.id = v.property_id WHERE v.id = ? AND p.owner_id = ?', [req.params.id, req.user.id]);
  if (!v) throw notFound('المعاينة غير موجودة');
  await query('UPDATE viewings SET status = ? WHERE id = ?', [status, v.id]);
  const msg = { confirmed: 'تم تأكيد موعد المعاينة', cancelled: 'تم رفض/إلغاء موعد المعاينة', done: 'تمت المعاينة' }[status];
  await notify(v.user_id, { type: 'viewing', title: msg, body: v.title, link: '/my-viewings' });
  res.json({ ok: true });
}));

export default r;
