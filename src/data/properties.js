import { useMemo, useSyncExternalStore } from "react";
import { getListings, useListings } from "./listings";
import villa from "../assets/Modern-villa.png";

// صور مؤقتة: استبدلها بصور العقارات الحقيقية (ضعها في src/assets/properties)
const IMG = [
  villa,
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&q=70",
  "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&q=70",
];

export const DEALS = { sale: "للبيع", rent: "للإيجار" };
export const TYPES = { villa: "فيلا", apartment: "شقة", duplex: "دوبلكس", townhouse: "تاون هاوس", studio: "ستوديو" };
export const CITIES = ["الشيخ زايد", "6 أكتوبر", "القاهرة الجديدة", "التجمع الخامس", "العاصمة الإدارية", "الساحل الشمالي"];

const p = (id, title, deal, type, city, district, price, beds, baths, area, i, extra = {}) => ({
  id, title, deal, type, city, district, price, beds, baths, area, image: IMG[i % 3], ...extra,
});

export const PROPERTIES = [
  p("1", "فيلا مستقلة بحديقة خاصة", "sale", "villa", "الشيخ زايد", "بيفرلي هيلز", 12500000, 5, 4, 420, 0, { featured: true }),
  p("2", "شقة ثلاث غرف بإطلالة مفتوحة", "rent", "apartment", "التجمع الخامس", "الحي الثالث", 25000, 3, 2, 180, 1, { featured: true }),
  p("3", "دوبلكس في كمبوند هادئ", "sale", "duplex", "6 أكتوبر", "الحي المتميز", 7800000, 4, 3, 260, 2, { featured: true }),
  p("4", "تاون هاوس بحديقة أمامية", "sale", "townhouse", "القاهرة الجديدة", "إيستاون", 9300000, 4, 3, 290, 0, { featured: true }),
  p("5", "شقة بتشطيب كامل قرب الخدمات", "sale", "apartment", "العاصمة الإدارية", "الحي السكني", 3900000, 2, 2, 125, 1),
  p("6", "ستوديو مفروش للإيجار الشهري", "rent", "studio", "الشيخ زايد", "زايد 2000", 14000, 1, 1, 62, 2),
  p("7", "فيلا بحمام سباحة", "sale", "villa", "الساحل الشمالي", "مراسي", 21000000, 5, 5, 480, 0),
  p("8", "شقة بحديقة في الطابق الأرضي", "sale", "apartment", "6 أكتوبر", "ماونتن فيو", 5200000, 3, 2, 190, 2),
  p("9", "دوبلكس للإيجار بتشطيب حديث", "rent", "duplex", "التجمع الخامس", "النرجس", 38000, 4, 3, 240, 1),
];

const TYPE_KEY = Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [v, k]));

// إعلان البائع بعد موافقة الأدمن يظهر للمشترين بنفس شكل بيانات العقارات
const fromListing = (l) => ({
  id: l.id, title: l.title, deal: l.deal === "للإيجار" ? "rent" : "sale", type: TYPE_KEY[l.type] || "apartment",
  city: l.city, district: l.district, price: Number(l.price), beds: Number(l.beds), baths: Number(l.baths), area: Number(l.area), image: l.images[0],
});

export const usePublished = () => {
  const ls = useListings();
  return useMemo(() => [...ls.filter((l) => l.status === "active").map(fromListing), ...PROPERTIES], [ls]);
};

export const getProperty = (id) => {
  const l = getListings().find((x) => x.id === String(id) && x.status === "active");
  return PROPERTIES.find((x) => x.id === String(id)) || (l && fromListing(l));
};

export const formatPrice = (x) =>
  `${x.price.toLocaleString("ar-EG")} ج.م${x.deal === "rent" ? " / شهر" : ""}`;

// ---------- المفضلة (محفوظة في المتصفح) ----------
const FAV_KEY = "diyar-favorites";
const listeners = new Set();
const readFavs = () => {
  try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; }
};
let favs = readFavs();

export const toggleFavorite = (id) => {
  favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
  try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch { /* التخزين غير متاح */ }
  listeners.forEach((l) => l());
};

export const useFavorites = () =>
  useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => favs
  );

// يحوّل فلاتر "البحث المحفوظ" لنفس بارامترات صفحة العقارات
export const searchToQuery = (f = {}) => {
  const q = new URLSearchParams();
  if (f.purpose) q.set("deal", /ايجار|إيجار/.test(f.purpose) ? "rent" : "sale");
  if (f.location) q.set("city", f.location);
  const beds = parseInt(f.rooms, 10);
  if (beds) q.set("beds", String(beds));
  const m = /(\d+)\s*(مليون|ألف)/.exec(f.price || "");
  if (m) q.set("max", String(Number(m[1]) * (m[2] === "مليون" ? 1e6 : 1e3)));
  return q.toString();
};
