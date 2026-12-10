import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "../../assets/diyar-logo.png";
import "../../styles/dashboard.css";

const NAV = {
  owner: [["نظرة عامة", "/owner"], ["عقاراتي", "/owner#listings"], ["الاستفسارات", "/inbox"], ["إعدادات الحساب", "/account"]],
  admin: [["نظرة عامة", "/admin"], ["المستخدمون والوكلاء"], ["إعلانات العقارات"], ["قائمة المراجعة", "/admin/reviews"], ["البلاغات"], ["التحليلات"], ["التصنيفات"], ["الإعدادات"]],
};

export default function DashboardLayout({ role, children }) {
  const [soon, setSoon] = useState("");
  const owner = role === "owner";

  return (
    <div className="d3" dir="rtl">
      <header className="d3-top">
        <Link to="/"><img src={logo} alt="ديار" height="44" /></Link>
        <span className="muted">{owner ? "مساحة المالك" : "مساحة الإدارة"}</span>
        <Link className="btn ghost push" to={owner ? "/" : "/admin"}>{owner ? "عرض الموقع" : "نظرة عامة على المنصة"}</Link>
        <b>{owner ? "عمر حسن" : "روان أحمد"}</b>
      </header>
      <div className="d3-body">
        <nav className="d3-side">
          {NAV[role].map(([label, to]) =>
            to ? (
              <NavLink key={label} to={to} end className={({ isActive }) => (isActive && !to.includes("#") ? "on" : "")}>{label}</NavLink>
            ) : (
              <button key={label} onClick={() => setSoon(label)}>{label}</button>
            )
          )}
          {soon && <small className="muted" role="status">«{soon}» قيد التطوير</small>}
          <Link className="out" to="/login">تسجيل الخروج</Link>
        </nav>
        <main className="d3-main">{children}</main>
      </div>
    </div>
  );
}