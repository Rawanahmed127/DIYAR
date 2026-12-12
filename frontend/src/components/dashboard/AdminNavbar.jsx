import { Link, useLocation } from "react-router-dom";
import { Bell, ExternalLink } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAdminStats } from "../../services/useAdminStats";

export default function AdminNavbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const pending = useAdminStats().data?.pendingReviews || 0;
  const today = new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });

  return (
    <header className="adm-top">
      <div className="adm-title">
        <b>{pathname.startsWith("/admin/reviews") ? "مراجعة الإعلانات" : "مساحة الإدارة"}</b>
        <small>{today}</small>
      </div>
      <Link to="/properties" className="adm-site" aria-label="عرض الموقع">
        <ExternalLink size={16} /> <span>عرض الموقع</span>
      </Link>
      <Link to="/admin/reviews" className="adm-bell" aria-label={`إعلانات بانتظار المراجعة: ${pending}`}>
        <Bell size={19} />
        {pending > 0 && <span className="adm-count">{pending}</span>}
      </Link>
      <div className="adm-user">
        <i>{user?.name?.[0]}</i>
        <div><b>{user?.name}</b><small>إدارة المنصة</small></div>
      </div>
    </header>
  );
}
