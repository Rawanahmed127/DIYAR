import { useSyncExternalStore } from 'react';
import villa from '../assets/Modern-villa.png';

// بيانات تجريبية محفوظة في localStorage (تتبدل بالـ API لاحقًا)
const KEY = 'diyar-listings';
const base = { type: 'شقة', deal: 'للبيع', city: 'القاهرة الجديدة', district: 'إيستاون', condition: 'جاهز للسكن', beds: 3, baths: 2, area: 185, furnished: 'غير مفروش', payment: 'دفع نقدي', flex: 'قابل للتفاوض', amenities: ['حديقة'], owner: 'عمر حسن', views: 0, inquiries: 0, images: [villa], description: 'شقة مشرقة وواسعة بمساحة معيشة مفتوحة وإطلالة على الحديقة.' };
const seed = [
  { ...base, id: 'DAR-1042', title: 'فيلا عصرية في بالم هيلز', type: 'فيلا', city: '6 أكتوبر', price: 12500000, status: 'active', views: 1240, inquiries: 12, images: [villa] },
  { ...base, id: 'DAR-1043', title: 'شقة بحديقة في إيستاون', price: 4800000, status: 'pending', request: 'new' },
  { ...base, id: 'DAR-1044', title: 'مسكن بجوار الحديقة في زايد', city: 'الشيخ زايد', price: 6250000, status: 'inactive', views: 640, inquiries: 4, images: [villa] },
];

let items = seed;
try { items = JSON.parse(localStorage.getItem(KEY)) || seed; } catch { /* نستخدم البيانات التجريبية */ }
const subs = new Set();
const commit = (next) => {
  items = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* المساحة ممتلئة */ }
  subs.forEach((f) => f());
};

export const useListings = () =>
  useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => items);
export const saveListing = (data) => {
  const item = { ...base, views: 0, ...data, id: data.id || `DAR-${Date.now().toString().slice(-6)}` };
  commit(items.some((x) => x.id === item.id) ? items.map((x) => (x.id === item.id ? item : x)) : [item, ...items]);
  return item;
};
export const patch = (id, changes) => commit(items.map((x) => (x.id === id ? { ...x, ...changes } : x)));
export const remove = (id) => commit(items.filter((x) => x.id !== id));
export const money = (n) => `${Number(n || 0).toLocaleString('en-US')} ج.م`;
export const STATUS = { active: 'نشط', pending: 'قيد المراجعة', inactive: 'غير نشط', rejected: 'مرفوض', draft: 'مسودة' };

// ---- كل عملية من البائع على إعلان منشور (تعديل/حذف/إيقاف/تفعيل) تفضل معلّقة لحد موافقة الأدمن ----
export const REQUESTS = { new: 'إعلان جديد', edit: 'تعديل إعلان', delete: 'طلب حذف', deactivate: 'طلب إيقاف', activate: 'طلب تفعيل' };
export const needsReview = (x) => x.status === 'pending' || !!x.request;
export const kindOf = (x) => x.request || 'new';
export const getListings = () => items;
export const requestChange = (id, request) => patch(id, { request, decision: undefined });

export const approve = (id) => {
  const x = items.find((i) => i.id === id);
  if (!x) return;
  const k = kindOf(x);
  if (k === 'delete') return remove(id);
  patch(id, { status: k === 'deactivate' ? 'inactive' : 'active', request: undefined, decision: undefined });
};

export const reject = (id, { reason, note }) => {
  const x = items.find((i) => i.id === id);
  if (!x) return;
  const k = kindOf(x);
  if (k === 'new' || k === 'edit') patch(id, { status: 'rejected', request: undefined, reason, note });
  else patch(id, { request: undefined, decision: `${reason}: ${note}` });
};
