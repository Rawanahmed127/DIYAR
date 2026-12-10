import { Link, NavLink } from "react-router-dom";
import { LayoutDashboard, ClipboardCheck, LogOut } from "lucide-react";
import { useListings } from "../../data/listings";
import logo from "../../assets/diyar-logo-light.png";

export default function AdminSidebar() {
  const pending = useListings().filter((x) => x.status === "pending").length;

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
        </nav>
        <Link className="adm-out" to="/login"><LogOut size={18} /> تسجيل الخروج</Link>
      </div>
    </aside>
  );
}
