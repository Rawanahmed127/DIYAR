import { useSyncExternalStore } from "react";

// بلاغات تجريبية محفوظة في المتصفح
const KEY = "diyar-reports";
const seed = [
  { id: "r1", property: "1", title: "فيلا مستقلة بحديقة خاصة", reason: "بيانات غير دقيقة في الإعلان", details: "المساحة المكتوبة أكبر من الحقيقية.", status: "open", date: "منذ يومين" },
  { id: "r2", property: "6", title: "ستوديو مفروش للإيجار الشهري", reason: "سعر مبالغ فيه", details: "نفس الوحدة معروضة بسعر أقل في إعلان آخر.", status: "open", date: "منذ 3 أيام" },
  { id: "r3", property: "3", title: "دوبلكس في كمبوند هادئ", reason: "إعلان مكرر", details: "", status: "resolved", date: "منذ أسبوع" },
];
let items = seed;
try { items = JSON.parse(localStorage.getItem(KEY)) || seed; } catch { /* نستخدم البيانات التجريبية */ }
const subs = new Set();
const commit = (n) => {
  items = n;
  try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* المساحة ممتلئة */ }
  subs.forEach((f) => f());
};

export const REPORT_STATUS = { open: "مفتوح", resolved: "تم الحل", dismissed: "تم التجاهل" };
export const useReports = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => items);
export const setReportStatus = (id, status) => commit(items.map((r) => (r.id === id ? { ...r, status } : r)));
export const addReport = ({ reason, details }, property = "") =>
  commit([{ id: `r${Date.now()}`, property, title: property ? `عقار رقم ${property}` : "إعلان غير محدد", reason, details, status: "open", date: "الآن" }, ...items]);
