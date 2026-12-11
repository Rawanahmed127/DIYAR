import { useSyncExternalStore } from "react";

// حسابات تجريبية محفوظة في المتصفح (تتبدل بالـ API لاحقًا)
const KEY = "diyar-users";
const seed = [
  { id: "u1", name: "عمر حسن", email: "owner@diyar.com", role: "owner", status: "active", joined: "مارس 2026" },
  { id: "u2", name: "محمد علي", email: "buyer@diyar.com", role: "buyer", status: "active", joined: "أبريل 2026" },
  { id: "u3", name: "منى خالد", email: "mona@mail.com", role: "owner", status: "active", joined: "مايو 2026" },
  { id: "u4", name: "كريم عادل", email: "karim@mail.com", role: "owner", status: "active", joined: "يونيو 2026" },
  { id: "u5", name: "سارة محمود", email: "sara@mail.com", role: "buyer", status: "active", joined: "يوليو 2026" },
  { id: "u6", name: "يوسف علي", email: "youssef@mail.com", role: "buyer", status: "suspended", joined: "أغسطس 2026" },
  { id: "u7", name: "هند سمير", email: "hend@mail.com", role: "owner", status: "pending", joined: "ديسمبر 2026" },
];

let users = seed;
try { users = JSON.parse(localStorage.getItem(KEY)) || seed; } catch { /* نستخدم البيانات التجريبية */ }
const subs = new Set();
const commit = (next) => {
  users = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* المساحة ممتلئة */ }
  subs.forEach((f) => f());
};

export const STATUS_LABEL = { active: "نشط", suspended: "موقوف", pending: "بانتظار الموافقة" };
export const ROLE_LABEL = { buyer: "مشتري", owner: "بائع" };

export const useUsers = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => users);
export const findUser = (email) => users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
export const setUserStatus = (id, status) => commit(users.map((u) => (u.id === id ? { ...u, status } : u)));
export const removeUser = (id) => commit(users.filter((u) => u.id !== id));

export const addUser = (data) => {
  const u = { id: `u${Date.now()}`, status: "active", joined: new Date().toLocaleDateString("ar-EG", { month: "long", year: "numeric" }), ...data };
  commit([...users, u]);
  return u;
};
// طلب انضمام بائع: الحساب بيفضل معلّق لحد موافقة الأدمن
export const registerOwner = ({ name, email }) => addUser({ name, email, role: "owner", status: "pending" });
