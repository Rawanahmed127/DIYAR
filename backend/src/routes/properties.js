import { Router } from 'express';
import { one, query } from '../config/db.js';
import { notFound, wrap } from '../utils/http.js';
import { optionalAuth, requireRole } from '../middleware/auth.js';
import { normDeal, normType, publicProperty } from '../utils/mappers.js';

const r = Router();

export async function withImages(rows, mapper = publicProperty) {
  if (!rows.length) return [];
  const imgs = await query('SELECT property_id, url FROM property_images WHERE property_id IN (?) ORDER BY position, id', [rows.map((x) => x.id)]);
  const by = {};
  imgs.forEach((i) => (by[i.property_id] ||= []).push(i.url));
  return rows.map((x) => mapper(x, by[x.id] || []));
}

const BASE = `SELECT p.*, CONCAT(u.first_name,' ',u.last_name) AS owner_name FROM properties p JOIN users u ON u.id = p.owner_id`;

// GET /api/properties?deal=sale&type=villa&city=..&min=&max=&beds=&q=&sort=price_asc&page=1&limit=12&featured=1
r.get('/', wrap(async (req, res) => {
  const q = req.query;
  const where = [`p.status = 'active'`];
  const args = [];
  const deal = normDeal(q.deal); if (deal) { where.push('p.deal = ?'); args.push(deal); }
  const type = normType(q.type); if (type) { where.push('p.type = ?'); args.push(type); }
  if (q.city) { where.push('p.city = ?'); args.push(String(q.city)); }
  if (q.min) { where.push('p.price >= ?'); args.push(Number(q.min)); }
  if (q.max) { where.push('p.price <= ?'); args.push(Number(q.max)); }
  if (q.beds) { where.push('p.beds >= ?'); args.push(Number(q.beds)); }
  if (q.featured) where.push('p.featured = 1');
  if (q.q) { where.push('(p.title LIKE ? OR p.district LIKE ? OR p.city LIKE ?)'); const s = `%${q.q}%`; args.push(s, s, s); }
  const order = { price_asc: 'p.price ASC', price_desc: 'p.price DESC', newest: 'p.created_at DESC' }[q.sort] || 'p.featured DESC, p.created_at DESC';
  const limit = Math.min(Math.max(Number(q.limit) || 12, 1), 60);
  const page = Math.max(Number(q.page) || 1, 1);
  const w = where.join(' AND ');
  const total = (await one(`SELECT COUNT(*) n FROM properties p WHERE ${w}`, args)).n;
  const rows = await query(`${BASE} WHERE ${w} ORDER BY ${order} LIMIT ? OFFSET ?`, [...args, limit, (page - 1) * limit]);
  res.json({ total, page, pages: Math.ceil(total / limit), items: await withImages(rows) });
}));

r.get('/cities', wrap(async (_req, res) => {
  res.json((await query(`SELECT city, COUNT(*) count FROM properties WHERE status='active' GROUP BY city ORDER BY count DESC`)));
}));

r.get('/:id', optionalAuth, wrap(async (req, res) => {
  const row = await one(`${BASE} WHERE p.id = ? AND p.status = 'active'`, [req.params.id]);
  if (!row) throw notFound('العقار غير موجود');
  await query('UPDATE properties SET views = views + 1 WHERE id = ?', [row.id]);
  const [p] = await withImages([row]);
  let isFavorite = false;
  if (req.user) isFavorite = !!(await one('SELECT 1 x FROM favorites WHERE user_id = ? AND property_id = ?', [req.user.id, row.id]));
  const similar = await withImages(await query(`${BASE} WHERE p.status='active' AND p.id <> ? AND (p.city = ? OR p.type = ?) ORDER BY p.created_at DESC LIMIT 3`, [row.id, row.city, row.type]));
  res.json({ ...p, isFavorite, similar });
}));

export const favoritesRouter = Router();
favoritesRouter.use(requireRole('buyer', 'owner'));
favoritesRouter.get('/', wrap(async (req, res) => {
  const rows = await query(`${BASE} JOIN favorites f ON f.property_id = p.id WHERE f.user_id = ? AND p.status='active' ORDER BY f.created_at DESC`, [req.user.id]);
  res.json(await withImages(rows));
}));
favoritesRouter.post('/:propertyId', wrap(async (req, res) => {
  if (!(await one(`SELECT id FROM properties WHERE id = ? AND status='active'`, [req.params.propertyId]))) throw notFound('العقار غير موجود');
  await query('INSERT IGNORE INTO favorites (user_id, property_id) VALUES (?,?)', [req.user.id, req.params.propertyId]);
  res.status(201).json({ ok: true, favorite: true });
}));
favoritesRouter.delete('/:propertyId', wrap(async (req, res) => {
  await query('DELETE FROM favorites WHERE user_id = ? AND property_id = ?', [req.user.id, req.params.propertyId]);
  res.json({ ok: true, favorite: false });
}));
// toggle (يناسب زرار القلب في الفرونت)
favoritesRouter.put('/:propertyId/toggle', wrap(async (req, res) => {
  const has = await one('SELECT 1 x FROM favorites WHERE user_id = ? AND property_id = ?', [req.user.id, req.params.propertyId]);
  if (has) await query('DELETE FROM favorites WHERE user_id = ? AND property_id = ?', [req.user.id, req.params.propertyId]);
  else await query('INSERT IGNORE INTO favorites (user_id, property_id) VALUES (?,?)', [req.user.id, req.params.propertyId]);
  res.json({ ok: true, favorite: !has });
}));

export default r;
