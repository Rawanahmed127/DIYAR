import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../../assets/diyar-logo-transparent.png";
import "../../styles/navbar.css";
import UserMenu from "./UserMenu";
import { useAuth } from "../../context/AuthContext";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Heart, ChevronDown } from "lucide-react";

const BASE_LINKS = [
  { to: "/properties?deal=sale", label: "شراء", type: "sale" },
  { to: "/properties?deal=rent", label: "إيجار", type: "rent" },
  { to: "/agents", label: "ابحث عن وكيل" },
  { to: "/about", label: "عن ديار" },
];

// الروابط بتتغير حسب الدور: المالك يشوف "عقاراتي" بدل "ابحث عن وكيل"
const linksFor = (role) =>
  role === "owner" ? BASE_LINKS.map((l) => (l.to === "/agents" ? { to: "/owner", label: "عقاراتي" } : l)) : BASE_LINKS;

const addAction = (role) =>
  role === "admin" ? null
  : role === "owner" ? { to: "/owner/properties/new", label: "إضافة عقار" }
  : role === "buyer" ? { to: "/register-owner", label: "أضف عقارك" }
  : { to: "/add-property", label: "أضف عقارك" };

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const links = linksFor(user?.role);
  const add = addAction(user?.role);
  const showFav = !user || user.role === "buyer";

  const close = () => setOpen(false);

  const isActive = (link) => {
    if (link.type) {
      return (
        location.pathname === "/properties" &&
        new URLSearchParams(location.search).get("deal") === link.type
      );
    }

    return location.pathname === link.to;
  };

  return (
    <div className="navbar-wrapper" dir="rtl">
      <motion.header
        className="navbar"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="navbar__inner">

          {/* Logo */}
          <Link to="/" className="navbar__logo-link" onClick={close}>
            <img src={logo} alt="ديار" className="navbar__logo" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="navbar__links" aria-label="التنقل الرئيسي">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`navbar__link ${
                  isActive(link) ? "active" : ""
                }`}
              >
                {link.label}
                {isActive(link) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="navbar__underline"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="navbar__actions">
{showFav && (
            <Link to="/favorites" className="navbar__fav">
            <Heart size={22} strokeWidth={1.6} />
            <span>المفضلة</span>
          </Link>
)}

          {user ? <UserMenu /> : <Link to="/login" className="btn-outline">دخول</Link>}

          {add && <Link to={add.to} className="btn-solid">{add.label}</Link>}
          </div>

          {/* Mobile Toggle */}
          <button
            className="navbar__burger"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "close" : "menu"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {open ? <X size={24} /> : <Menu size={24} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              className="navbar__mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <nav className="navbar__mobile-links">
                {links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={close}
                    className={`navbar__mobile-link ${
                      isActive(link) ? "active" : ""
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      size={16}
                      className="navbar__mobile-arrow"
                    />
                  </Link>
                ))}
              </nav>

              <div className="navbar__mobile-actions">
{showFav && (
                <Link to="/favorites" className="btn-outline" onClick={close}>
                  <Heart size={22} strokeWidth={1.6} />
                  <span>المفضلة</span>
                </Link>
)}

                {user ? <UserMenu onNavigate={close} /> : <Link to="/login" className="btn-outline" onClick={close}>دخول</Link>}

                {add && <Link to={add.to} className="btn-solid" onClick={close}>{add.label}</Link>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </div>
  );
}