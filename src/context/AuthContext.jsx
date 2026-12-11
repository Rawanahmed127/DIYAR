import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addUser, findUser, useUsers } from "../data/users";

const KEY = "diyar-user";
const AuthContext = createContext(null);

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};

// تجريبي لحد ما الباك إند يجهز: الإيميل اللي يبدأ بـ admin أو owner بياخد الدور ده، والباقي مشتري
const roleFromEmail = (email) =>
  /^admin/i.test(email) ? "admin" : /^(owner|seller)/i.test(email) ? "owner" : "buyer";

// الأدمن بس عنده داشبورد، والباقي بيفتح الهوم
export const homeFor = (role) => (role === "admin" ? "/admin" : "/");

const NAMES = { admin: "روان أحمد", owner: "عمر حسن", buyer: "محمد علي" };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(read);
  const users = useUsers();

  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* التخزين غير متاح */ }
    setUser(null);
  }, []);

  // لو الأدمن أوقف الحساب وهو مسجّل دخول، يتسجّل خروجه
  useEffect(() => {
    if (user && users.find((u) => u.email.toLowerCase() === user.email.toLowerCase())?.status === "suspended") logout();
  }, [users, user, logout]);

  const login = useCallback((email) => {
    let role = roleFromEmail(email);
    let name = NAMES[role];
    if (role !== "admin") {
      let acc = findUser(email);
      if (!acc) acc = addUser({ name, email, role });
      if (acc.status === "suspended") return { error: "تم إيقاف هذا الحساب. تواصل مع الإدارة." };
      name = acc.name;
      // البائع بيشتغل كبائع بعد موافقة الأدمن، وقبلها بيدخل كمشتري
      role = acc.role === "owner" && acc.status === "active" ? "owner" : "buyer";
    }
    const next = { email, role, name };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* التخزين غير متاح */ }
    setUser(next);
    return { user: next };
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
