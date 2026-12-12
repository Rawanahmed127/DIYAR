import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { one, query } from '../config/db.js';
import { ApiError, bad, emailOk, forbidden, str, strongPassword, unauthorized, wrap } from '../utils/http.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { userDto } from '../utils/mappers.js';

const r = Router();
const deviceOf = (req) => {
  const ua = req.headers['user-agent'] || '';
  const os = /Windows/.test(ua) ? 'Windows' : /iPhone|iPad/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : 'جهاز';
  const br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : 'متصفح';
  return `${os} على ${br}`;
};

async function startSession(req, user) {
  const sid = crypto.randomUUID();
  await query('INSERT INTO sessions (id, user_id, device, ip) VALUES (?,?,?,?)', [sid, user.id, deviceOf(req), req.ip]);
  return signToken(user, sid);
}

const sessionUser = (u) => ({ ...userDto(u), role: u.role, pendingOwner: u.role === 'owner' && u.status === 'pending' });

async function createUser(body, role) {
  const email = str(body.email, 190).toLowerCase();
  const first = str(body.firstName || (body.name || '').split(' ')[0], 80);
  const last = str(body.lastName || (body.name || '').split(' ').slice(1).join(' '), 80);
  if (!first) throw bad('الاسم مطلوب');
  if (!emailOk(email)) throw bad('البريد الإلكتروني غير صحيح');
  if (!strongPassword(body.password)) throw bad('كلمة المرور لازم 8 أحرف على الأقل، مع حروف وأرقام');
  if (body.confirmPassword !== undefined && body.confirmPassword !== body.password) throw bad('كلمتا المرور غير متطابقتين');
  const hash = await bcrypt.hash(body.password, 10);
  const status = role === 'owner' ? 'pending' : 'active';
  if (await one('SELECT id FROM users WHERE email = ?', [email])) throw new ApiError(409, 'البريد الإلكتروني مستخدم بالفعل');
  const res = await query(
    'INSERT INTO users (first_name,last_name,email,password_hash,phone,role,status) VALUES (?,?,?,?,?,?,?)',
    [first, last, email, hash, str(body.phone, 30) || null, role, status],
  );
  return { id: res.insertId, email };
}

// تسجيل مشتري: الحساب بيتفعّل على طول
r.post('/register', wrap(async (req, res) => {
  const u = await createUser(req.body, 'buyer');
  res.status(201).json({ ok: true, email: u.email, message: 'تم إنشاء حسابك، سجّل الدخول' });
}));

// طلب انضمام بائع: الحساب بيفضل pending لحد موافقة الأدمن
r.post('/register-owner', wrap(async (req, res) => {
  const u = await createUser(req.body, 'owner');
  res.status(201).json({ ok: true, email: u.email, message: 'تم استلام طلبك. سيتمكن حسابك من نشر الإعلانات بعد موافقة الإدارة.' });
}));

r.post('/login', wrap(async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase();
  const u = await one('SELECT * FROM users WHERE email = ?', [email]);
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password_hash))) throw unauthorized('البريد الإلكتروني أو كلمة المرور غير صحيحة');
  if (u.status === 'suspended') throw forbidden('تم إيقاف هذا الحساب. تواصل مع الإدارة.');
  // البائع مايدخلش على حسابه غير لما الأدمن يفعّله
  if (u.role === 'owner' && u.status === 'pending') throw forbidden('حسابك كبائع لسه بانتظار موافقة الإدارة. جرّب تدخل تاني بعد ما تتفعّل.');
  res.json({ token: await startSession(req, u), user: sessionUser(u) });
}));

r.post('/logout', requireAuth, wrap(async (req, res) => {
  await query('UPDATE sessions SET revoked = 1 WHERE id = ?', [req.user.sid]);
  res.json({ ok: true });
}));

r.get('/me', requireAuth, (req, res) => res.json({ user: sessionUser(req.user) }));

export default r;
