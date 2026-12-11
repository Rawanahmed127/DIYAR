import { Navigate, Outlet, useLocation } from "react-router-dom";
import { homeFor, useAuth } from "../context/AuthContext";

// يحمي صفحات المالك والأدمن: لازم تسجيل دخول بالدور المناسب
export default function RequireRole({ role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
