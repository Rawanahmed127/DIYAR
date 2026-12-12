import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ApiError, api, getToken, setToken } from "../services/api";

const KEY = "diyar-user";
const AuthContext = createContext(null);

const cached = () => {
  if (!getToken()) return null;
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};
const store = (u) => {
  try { u ? localStorage.setItem(KEY, JSON.stringify(u)) : localStorage.removeItem(KEY); } catch { /* التخزين غير متاح */ }
};

// الأدمن بس عنده داشبورد، والباقي بيفتح الهوم
export const homeFor = (role) => (role === "admin" ? "/admin" : "/");

export function AuthProvider({ children }) {
  const [user, setUser] = useState(cached);
  const navigate = useNavigate();
  const location = useLocation();

  const clear = useCallback(() => {
    setToken(null); store(null); setUser(null);
    window.dispatchEvent(new Event("diyar:session-cleared"));
  }, []);

  // زرار المفضلة للزائر → صفحة تسجيل الدخول
  useEffect(() => {
    const go = () => navigate("/login", { state: { from: location.pathname } });
    window.addEventListener("diyar:need-login", go);
    return () => window.removeEventListener("diyar:need-login", go);
  }, [navigate, location.pathname]);

  // نتأكد من الجلسة مع السيرفر (لو الأدمن أوقف الحساب أو الجلسة انتهت بيتطلّع)
  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me").then((d) => { store(d.user); setUser(d.user); }).catch((e) => { if (e.status === 401 || e.status === 403) clear(); });
  }, [clear]);

  useEffect(() => {
    window.addEventListener("diyar:unauthorized", clear);
    return () => window.removeEventListener("diyar:unauthorized", clear);
  }, [clear]);

  // بترجّع { user } أو { error } أو { needsVerification, email }
  const login = useCallback(async (email, password) => {
    try {
      const d = await api("/auth/login", { method: "POST", body: { email, password } });
      setToken(d.token); store(d.user); setUser(d.user);
      return { user: d.user };
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      if (e.data?.needsVerification) return { needsVerification: true, email: e.data.email || email, error: e.message };
      return { error: e.message };
    }
  }, []);

  const logout = useCallback(() => {
    api("/auth/logout", { method: "POST", body: {} }).catch(() => {});
    clear();
  }, [clear]);

  const refresh = useCallback(async () => {
    const d = await api("/auth/me");
    store(d.user); setUser(d.user);
    return d.user;
  }, []);

  const value = useMemo(() => ({ user, login, logout, refresh }), [user, login, logout, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
