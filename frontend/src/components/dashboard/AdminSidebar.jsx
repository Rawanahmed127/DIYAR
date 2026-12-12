import { Link, NavLink } from "react-router-dom";
import { LayoutDashboard, ClipboardCheck, Users, Flag, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAdminStats } from "../../services/useAdminStats";
import logo from "../../assets/diyar-logo-light.png";

export default function AdminSidebar() {
  const { logout } = useAuth();
  const stats = useAdminStats().data;
  const pending = (stats?.pendingReviews || 0) + (stats?.pendingOwners || 0);
  const open = stats?.openReports || 0;

  return (
    <aside className="adm-side">
      <div className="adm-side__in">
        <Link to="/admin" className="adm-logo"><img src={logo} alt="ديار" /></Link>
        <nav aria-label="أقسام الإدارة">
          <NavLink to="/admin" end><LayoutDashboard size={18} /> نظرة عامة</NavLink>
          <NavLink to="/admin/reviews">
            <ClipboardCheck size={18} /> قائمة المراجعة
            {pending > 0 && <span className="adm-count">{pending}</span>}
          </NavLink>
          <NavLink to="/admin/users"><Users size={18} /> المستخدمون</NavLink>
          <NavLink to="/admin/reports">
            <Flag size={18} /> البلاغات
            {open > 0 && <span className="adm-count">{open}</span>}
          </NavLink>
        </nav>
        <Link className="adm-out" to="/" onClick={logout}><LogOut size={18} /> تسجيل الخروج</Link>
      </div>
    </aside>
  );
}
