import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const items = [
  { to: "/account", label: "البيانات الشخصية", end: true },
  { to: "/account/security", label: "كلمة المرور والأمان" },
  { to: "/account/notifications", label: "تفضيلات التنبيهات" },
  { to: "/account/saved-searches", label: "معايير البحث المحفوظة", roles: ["buyer"] },
  { to: "/account/properties", label: "عقاراتي", roles: ["owner"] },
  { to: "/favorites", label: "المفضلة", roles: ["buyer"] },
];

export default function AccountSidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const visible = items.filter((i) => !i.roles || i.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="account-sidebar">
      <h2>حسابي</h2>

      <nav className="account-nav" aria-label="أقسام الحساب">
        {visible.map((item) => (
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