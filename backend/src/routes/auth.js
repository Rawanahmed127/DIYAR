import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { one, query } from '../config/db.js';
import { ApiError, bad, emailOk, forbidden, str, strongPassword, unauthorized, wrap } from '../utils/http.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { sendCode } from '../utils/mail.js';
import { userDto } from '../utils/mappers.js';

const r = Router();
const CODE_TTL_MIN = 10;
const MAX_ATTEMPTS = 5;

const purposeOf = (p) => (/reset|forgot|password/i.test(p || '') ? 'reset_password' : 'verify_email');
const deviceOf = (req) => {
  const ua = req.headers['user-agent'] || '';
  const os = /Windows/.test(ua) ? 'Windows' : /iPhone|iPad/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : 'جهاز';
  const br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : 'متصفح';
  return `${os} على ${br}`;
};

async function issueCode(email, purpose) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  await query('UPDATE email_codes SET used = 1 WHERE email = ? AND purpose = ? AND used = 0', [email, purpose]);
  await query(
    'INSERT INTO email_codes (email, purpose, code_hash, expires_at) VALUES (?,?,?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
    [email, purpose, await bcrypt.hash(code, 8), CODE_TTL_MIN],
  );
  await sendCode(email, code, purpose);
}

// يرجّع { ok } أو { ok:false, reason:'invalid'|'expired' } — نفس شكل authApi.js في الفرونت
async function checkCode(email, purpose, code, consume) {
  const row = await one(
    'SELECT * FROM email_codes WHERE email = ? AND purpose = ? AND used = 0 ORDER BY id DESC LIMIT 1',
    [email, purpose],
  );
  if (!row) return { ok: false, reason: 'expired' };
  if (new Date(row.expires_at.replace(' ', 'T')) < new Date() || row.attempts >= MAX_ATTEMPTS) return { ok: false, reason: 'expired' };
  if (!(await bcrypt.compare(String(code || ''), row.code_hash))) {
    await query('UPDATE email_codes SET attempts = attempts + 1 WHERE id = ?', [row.id]);
    return { ok: false, reason: 'invalid' };
  }
  if (consume) await query('UPDATE email_codes SET used = 1 WHERE id = ?', [row.id]);
  return { ok: true, id: row.id };
}

async function startSession(req, user) {
  const sid = crypto.randomUUID();
  await query('INSERT INTO sessions (id, user_id, device, ip) VALUES (?,?,?,?)', [sid, user.id, deviceOf(req), req.ip]);
  return signToken(user, sid);
}

const sessionUser = (u) => ({ ...userDto(u), role: u.role === 'owner' && u.status !== 'active' ? 'buyer' : u.role, pendingOwner: u.role === 'owner' && u.status === 'pending' });

async function createUser(body, role) {
  const email = str(body.email, 190).toLowerCase();
  const first = str(body.firstName || (body.name || '').split(' ')[0], 80);
  const last = str(body.lastName || (body.name || '').split(' ').slice(1).join(' '), 80);
  if (!first) throw bad('الاسم مطلوب');
  if (!emailOk(email)) throw bad('البريد الإلكتروني غير صحيح');
  if (!strongPassword(body.password)) throw bad('كلمة المرور لازم 8 أحرف على الأقل، مع حروف وأرقام');
  if (body.confirmPassword !== undefined && body.confirmPassword !== body.password) throw bad('كلمتا المرور غير متطابقتين');
  if (await one('SELECT id FROM users WHERE email = ?', [email])) throw new ApiError(409, 'البريد الإلكتروني مستخدم بالفعل');
  const hash = await bcrypt.hash(body.password, 10);
  const status = role === 'owner' ? 'pending' : 'active';
  const res = await query(
    'INSERT INTO users (first_name,last_name,email,password_hash,phone,role,status) VALUES (?,?,?,?,?,?,?)',
    [first, last, email, hash, str(body.phone, 30) || null, role, status],
  );
  await issueCode(email, 'verify_email');
  return { id: res.insertId, email };
}

// تسجيل مشتري → بعدين /verify-email
r.post('/register', wrap(async (req, res) => {
  const u = await createUser(req.body, 'buyer');
  res.status(201).json({ ok: true, email: u.email, message: 'تم إرسال كود التأكيد على بريدك' });
}));

// طلب انضمام بائع: الحساب بيفضل pending لحد موافقة الأدمن
r.post('/register-owner', wrap(async (req, res) => {
  const u = await createUser(req.body, 'owner');
  res.status(201).json({ ok: true, email: u.email, message: 'تم استلام طلبك. سيتمكن حسابك من نشر الإعلانات بعد موافقة الإدارة.' });
}));

r.post('/verify-code', wrap(async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase();
  const purpose = purposeOf(req.body.purpose);
  const out = await checkCode(email, purpose, req.body.code, purpose === 'verify_email');
  if (out.ok && purpose === 'verify_email') await query('UPDATE users SET email_verified = 1 WHERE email = ?', [email]);
  res.json(out.ok ? { ok: true } : { ok: false, reason: out.reason });
}));

r.post('/resend-code', wrap(async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase();
  const purpose = purposeOf(req.body.purpose);
  if (await one('SELECT id FROM users WHERE email = ?', [email])) await issueCode(email, purpose);
  res.json({ ok: true }); // نفس الرد دايمًا عشان ما نكشفش الإيميلات المسجلة
}));

r.post('/login', wrap(async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase();
  const u = await one('SELECT * FROM users WHERE email = ?', [email]);
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password_hash))) throw unauthorized('البريد الإلكتروني أو كلمة المرور غير صحيحة');
  if (u.status === 'suspended') throw forbidden('تم إيقاف هذا الحساب. تواصل مع الإدارة.');
  if (!u.email_verified && u.role !== 'admin') {
    await issueCode(email, 'verify_email');
    return res.status(403).json({ error: 'لازم تأكدي بريدك الإلكتروني الأول', needsVerification: true, email });
  }
  res.json({ token: await startSession(req, u), user: sessionUser(u) });
}));

// بعد تأكيد الإيميل مباشرة (اختياري): تسجيل دخول بالكود
r.post('/logout', requireAuth, wrap(async (req, res) => {
  await query('UPDATE sessions SET revoked = 1 WHERE id = ?', [req.user.sid]);
  res.json({ ok: true });
}));

r.get('/me', requireAuth, (req, res) => res.json({ user: sessionUser(req.user) }));

// ---- نسيت كلمة المرور ----
r.post('/forgot-password', wrap(async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase();
  if (!emailOk(email)) throw bad('البريد الإلكتروني غير صحيح');
  if (await one('SELECT id FROM users WHERE email = ?', [email])) await issueCode(email, 'reset_password');
  res.json({ ok: true });
}));

r.post('/reset-password', wrap(async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase();
  if (!strongPassword(req.body.password)) throw bad('كلمة المرور لازم 8 أحرف على الأقل، مع حروف وأرقام');
  if (req.body.confirmPassword !== undefined && req.body.confirmPassword !== req.body.password) throw bad('كلمتا المرور غير متطابقتين');
  const out = await checkCode(email, 'reset_password', req.body.code, true);
  if (!out.ok) throw bad(out.reason === 'expired' ? 'الكود منتهي' : 'الكود غير صحيح', { reason: out.reason });
  const u = await one('SELECT id FROM users WHERE email = ?', [email]);
  if (!u) throw bad('الحساب غير موجود');
  await query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(req.body.password, 10), u.id]);
  await query('UPDATE sessions SET revoked = 1 WHERE user_id = ?', [u.id]); // نطلّع كل الأجهزة
  res.json({ ok: true });
}));

export default r;
