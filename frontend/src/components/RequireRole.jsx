import { Navigate, Outlet, useLocation } from "react-router-dom";
import { homeFor, useAuth } from "../context/AuthContext";

// يحمي الصفحات حسب الدور.
//   <RequireRole role="owner" />                 بائع بس
//   <RequireRole roles={["buyer","owner"]} />     أكتر من دور
//   <RequireRole role="buyer" guest />            الزائر كمان مسموح له (زي المفضلة)
// الزائر بيروح لتسجيل الدخول، ومين دوره غلط بيرجع لصفحته الرئيسية.
export default function RequireRole({ role, roles, guest = false }) {
  const { user } = useAuth();
  const location = useLocation();
  const allowed = roles || [role];

  if (!user) return guest ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!allowed.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

// صفحات للزائر بس (زي طلب الانضمام كبائع): المسجّل بيرجع لصفحته
export function GuestOnly() {
  const { user } = useAuth();
  return user ? <Navigate to={homeFor(user.role)} replace /> : <Outlet />;
}
