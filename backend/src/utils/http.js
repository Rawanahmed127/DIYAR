export class ApiError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}
export const bad = (m, extra) => new ApiError(400, m, extra);
export const unauthorized = (m = 'سجّلي الدخول الأول') => new ApiError(401, m);
export const forbidden = (m = 'غير مسموح لك بالوصول') => new ApiError(403, m);
export const notFound = (m = 'غير موجود') => new ApiError(404, m);

export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const errorHandler = (err, _req, res, _next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'حجم الطلب كبير جدًا' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'حصل خطأ في السيرفر' : err.message, ...(err.extra || {}) });
};

export const str = (v, max = 255) => (v == null ? '' : String(v).trim().slice(0, max));
export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const strongPassword = (p) =>
  typeof p === 'string' && p.length >= 8 && /[A-Za-z\u0600-\u06FF]/.test(p) && /\d/.test(p);
