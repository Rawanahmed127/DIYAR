import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const MENUS = {
  buyer: [["معايناتي", "/my-viewings"], ["المفضلة", "/favorites"], ["البحث المحفوظ", "/saved-searches"], ["التنبيهات", "/notifications"], ["حسابي", "/account"]],
  owner: [["عقاراتي", "/owner"], ["إضافة عقار", "/owner/properties/new"], ["الاستفسارات", "/inbox"], ["التنبيهات", "/notifications"], ["حسابي", "/account"]],
  admin: [["لوحة الإدارة", "/admin"], ["قائمة المراجعة", "/admin/reviews"]],
};

export default function UserMenu({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const away = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const out = () => {
    logout();
    setOpen(false);
    onNavigate?.();
    navigate("/");
  };

  return (
    <div className="umenu" ref={box}>
      <button type="button" className="umenu__btn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <i>{user.name[0]}</i>
        <span>{user.name}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="umenu__list" role="menu">
          {MENUS[user.role].map(([label, to]) => (
            <Link key={to} to={to} role="menuitem" onClick={() => { setOpen(false); onNavigate?.(); }}>{label}</Link>
          ))}
          <button type="button" role="menuitem" onClick={out}>تسجيل الخروج</button>
        </div>
      )}
    </div>
  );
}
