import jwt from 'jsonwebtoken';
import 'dotenv/config';
import { one, query } from '../config/db.js';
import { forbidden, unauthorized, wrap } from '../utils/http.js';

export const signToken = (user, sid) =>
  jwt.sign({ uid: user.id, sid }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

async function load(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return null;
  let p;
  try { p = jwt.verify(token, process.env.JWT_SECRET); } catch { throw unauthorized('الجلسة انتهت، سجّلي الدخول تاني'); }
  const s = await one('SELECT revoked FROM sessions WHERE id = ? AND user_id = ?', [p.sid, p.uid]);
  if (!s || s.revoked) throw unauthorized('تم إنهاء هذه الجلسة');
  const u = await one('SELECT * FROM users WHERE id = ?', [p.uid]);
  if (!u) throw unauthorized();
  if (u.status === 'suspended') throw forbidden('تم إيقاف هذا الحساب. تواصل مع الإدارة.');
  if (u.role === 'owner' && u.status === 'pending') throw forbidden('حسابك بانتظار موافقة الإدارة.');
  query('UPDATE sessions SET last_active = NOW() WHERE id = ?', [p.sid]).catch(() => {});
  // البائع بيشوف واجهة البائع من أول لحظة، لكن النشر للعامة بيستنى موافقة الأدمن على حسابه (بتتفحص عند الموافقة على الإعلان)
  const effectiveRole = u.role;
  return { ...u, effectiveRole, sid: p.sid };
}

export const optionalAuth = wrap(async (req, _res, next) => { req.user = await load(req); next(); });
export const requireAuth = wrap(async (req, _res, next) => {
  req.user = await load(req);
  if (!req.user) throw unauthorized();
  next();
});
export const requireRole = (...roles) => [
  requireAuth,
  (req, _res, next) => (roles.includes(req.user.effectiveRole) ? next() : next(forbidden())),
];
