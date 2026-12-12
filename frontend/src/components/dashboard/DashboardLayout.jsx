import { NavLink } from "react-router-dom";
import Navbar from "../public/Navbar";
import Footer from "../public/Footer";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";
import "../../styles/dashboard.css";

const OWNER_NAV = [["عقاراتي", "/owner"], ["إضافة عقار", "/owner/properties/new"], ["إعدادات الحساب", "/account"]];

export default function DashboardLayout({ role, children }) {
  if (role === "admin") {
    return (
      <div className="site" dir="rtl">
        <div className="adm">
          <AdminSidebar />
          <div className="adm-body">
            <AdminNavbar />
            <main className="d3 adm-main">{children}</main>
            <Footer />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <div className="d3">
        <nav className="d3-tabs" aria-label="مساحة المالك">
          {OWNER_NAV.map(([label, to]) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
        <main>{children}</main>
      </div>
      <Footer />
    </div>
  );
}
