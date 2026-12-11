import { Link, useLocation } from "react-router-dom";
import { Bell, ExternalLink } from "lucide-react";
import { useListings } from "../../data/listings";

export default function AdminNavbar() {
  const { pathname } = useLocation();
  const pending = useListings().filter((x) => x.status === "pending").length;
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
        <i>ر</i>
        <div><b>روان أحمد</b><small>مديرة المنصة</small></div>
      </div>
    </header>
  );
}
