import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const items = [
  { to: "/account", label: "البيانات الشخصية", end: true },
  { to: "/account/security", label: "كلمة المرور والأمان" },
  { to: "/account/notifications", label: "تفضيلات التنبيهات" },
  { to: "/account/saved-searches", label: "معايير البحث المحفوظة" },
  { to: "/account/properties", label: "عقاراتي" },
  { to: "/favorites", label: "المفضلة" },
];

export default function AccountSidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="account-sidebar">
      <h2>حسابي</h2>

      <nav className="account-nav" aria-label="أقسام الحساب">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `account-nav__link${isActive ? " is-active" : ""}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="account-sidebar__footer">
        <button type="button" className="account-nav__logout" onClick={handleLogout}>
          تسجيل الخروج
        </button>
        <p>بياناتك في مكان واحد، وتحكّم كامل في تفضيلاتك.</p>
      </div>
    </aside>
  );
}