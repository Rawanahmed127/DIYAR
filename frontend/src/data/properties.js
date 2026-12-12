import { useEffect, useState, useSyncExternalStore } from "react";
import { api, assetUrl, get, getToken } from "../services/api";
import { useAuth } from "../context/AuthContext";

// ---------- ثوابت للواجهة (مش بيانات تجريبية) ----------
export const DEALS = { sale: "للبيع", rent: "للإيجار" };
export const TYPES = { villa: "فيلا", apartment: "شقة", duplex: "دوبلكس", townhouse: "تاون هاوس", studio: "ستوديو" };
export const CITIES = ["الشيخ زايد", "6 أكتوبر", "القاهرة الجديدة", "التجمع الخامس", "العاصمة الإدارية", "الساحل الشمالي"];

// بيحوّل الـ property الراجع من الـ API لنفس الشكل اللي الصفحات متعودة عليه
export const normalize = (p) => ({
  ...p,
  image: assetUrl(p.image),
  images: (p.images || []).map(assetUrl),
});

export const formatPrice = (x) =>
  `${Number(x.price).toLocaleString("ar-EG")} ج.م${x.deal === "rent" ? " / شهر" : ""}`;

// ---------- كتالوج العقارات المنشورة (من الباك إند) ----------
let catalog = { items: [], loading: false, loaded: false };
const subs = new Set();
const emit = (next) => { catalog = next; subs.forEach((f) => f()); };

export async function loadCatalog(force = false) {
  if (catalog.loading || (catalog.loaded && !force)) return;
  // لو عندنا نتائج قديمة بنحدّثها في الخلفية من غير ما نرجّع شاشة "جاري التحميل"
  emit({ ...catalog, loading: true });
  try {
    const items = [];
    for (let page = 1; page <= 10; page++) {
      const d = await get("/properties", { limit: 60, page });
      items.push(...d.items.map(normalize));
      if (page >= d.pages) break;
    }
    emit({ items, loading: false, loaded: true });
  } catch {
    emit({ items: catalog.items, loading: false, loaded: catalog.loaded });
  }
}

const subscribe = (f) => (subs.add(f), () => subs.delete(f));

const REFRESH_MS = 60 * 1000;

export const useCatalog = () => {
  const c = useSyncExternalStore(subscribe, () => catalog);
  useEffect(() => {
    // كل ما صفحة تتفتح نجيب أحدث العقارات المنشورة (عشان اللي الأدمن وافق عليه ظهر)،
    // ونحدّث كل دقيقة ولما المشتري يرجع للتاب
    loadCatalog(true);
    const refresh = () => { if (document.visibilityState === "visible") loadCatalog(true); };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return { items: c.items, loading: !c.loaded };
};
export const usePublished = () => useCatalog().items;

// قراءة متزامنة من الكاش (لو العقار اتحمّل قبل كده)
export const getProperty = (id) => catalog.items.find((x) => String(x.id) === String(id));

// تفاصيل عقار واحد (بيجيب كمان المشابهة وحالة المفضلة)
export function useProperty(id) {
  const [s, setS] = useState({ property: null, loading: true });
  useEffect(() => {
    let alive = true;
    setS({ property: null, loading: true });
    api(`/properties/${id}`)
      .then((p) => alive && setS({ property: { ...normalize(p), similar: (p.similar || []).map(normalize) }, loading: false }))
      .catch(() => alive && setS({ property: null, loading: false }));
    return () => { alive = false; };
  }, [id]);
  return s;
}

// ---------- المفضلة (محفوظة في الداتابيز للمستخدم المسجّل) ----------
let favs = [];
let favsLoaded = false;
const favSubs = new Set();
const setFavs = (n) => { favs = n; favSubs.forEach((f) => f()); };

async function loadFavorites() {
  if (favsLoaded || !getToken()) return;
  favsLoaded = true;
  try { setFavs((await get("/favorites")).map((p) => p.id)); } catch { favsLoaded = false; }
}
const resetFavorites = () => { favsLoaded = false; setFavs([]); };
if (typeof window !== "undefined") window.addEventListener("diyar:session-cleared", resetFavorites);

export const toggleFavorite = async (id) => {
  if (!getToken()) return window.dispatchEvent(new Event("diyar:need-login"));
  const had = favs.includes(id);
  setFavs(had ? favs.filter((x) => x !== id) : [...favs, id]); // تحديث فوري
  try { await api(`/favorites/${id}/toggle`, { method: "PUT", body: {} }); }
  catch { setFavs(had ? [...favs, id] : favs.filter((x) => x !== id)); }
};

export const useFavorites = () => {
  const { user } = useAuth();
  useEffect(() => { if (user) loadFavorites(); }, [user]);
  return useSyncExternalStore((cb) => (favSubs.add(cb), () => favSubs.delete(cb)), () => favs);
};

// يحوّل فلاتر "البحث المحفوظ" لنفس بارامترات صفحة العقارات
export const searchToQuery = (f = {}) => {
  const q = new URLSearchParams();
  if (f.purpose) q.set("deal", /ايجار|إيجار/.test(f.purpose) ? "rent" : "sale");
  if (f.category) { const k = Object.keys(TYPES).find((x) => TYPES[x] === f.category); if (k) q.set("type", k); }
  if (f.location) q.set("city", f.location);
  const beds = parseInt(f.rooms, 10);
  if (beds) q.set("beds", String(beds));
  const m = /(\d+)\s*(مليون|ألف)/.exec(f.price || "");
  if (m) q.set("max", String(Number(m[1]) * (m[2] === "مليون" ? 1e6 : 1e3)));
  return q.toString();
};
