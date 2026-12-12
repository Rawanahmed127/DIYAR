// عميل الـ API الوحيد في المشروع — كل الصفحات بتكلم الباك إند من هنا.
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "diyar-token";

export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
export const setToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* التخزين غير متاح */ }
};

// الصور اللي راجعة من الباك إند (/uploads/..) محتاجة الـ base في الإنتاج
export const assetUrl = (p) => (!p ? "" : /^(https?:|data:)/.test(p) ? p : `${BASE}${p}`);

export class ApiError extends Error {
  constructor(message, status, data) { super(message); this.status = status; this.data = data; }
}

export async function api(path, { method = "GET", body, params } = {}) {
  const qs = params
    ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null && v !== false)).toString()
    : "";
  let res;
  try {
    res = await fetch(`${BASE}/api${path}${qs}`, {
      method,
      headers: { "Content-Type": "application/json", ...(getToken() && { Authorization: `Bearer ${getToken()}` }) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("تعذّر الاتصال بالسيرفر، تأكد إنه شغال.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && getToken()) {
    setToken(null);
    window.dispatchEvent(new Event("diyar:unauthorized")); // AuthContext بيسمع له ويطلّع المستخدم
  }
  if (!res.ok) throw new ApiError(data.error || "حصل خطأ، حاول مرة تانية.", res.status, data);
  return data;
}

export const get = (p, params) => api(p, { params });
export const post = (p, body) => api(p, { method: "POST", body: body ?? {} });
export const put = (p, body) => api(p, { method: "PUT", body: body ?? {} });
export const patch = (p, body) => api(p, { method: "PATCH", body: body ?? {} });
export const del = (p) => api(p, { method: "DELETE" });
