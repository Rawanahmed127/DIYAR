import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import AccountSidebar from "./AccountSidebar";

// aside = العمود الجانبي (اختياري). من غيره الصفحة بتبقى عمودين بس.
export default function AccountShell({ crumb, title, subtitle, aside, children }) {
  return (
    <motion.div
      className="account-shell"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <nav className="account-crumbs" aria-label="مسار الصفحة">
        <Link to="/">الرئيسية</Link>
        <span>/</span>
        <Link to="/account">حسابي</Link>
        <span>/</span>
        <span aria-current="page">{crumb}</span>
      </nav>

      <header className="account-head">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </header>

      <div className={`account-grid${aside ? "" : " account-grid--two"}`}>
        <AccountSidebar />
        <div className="account-main">{children}</div>
        {aside && <aside className="account-aside">{aside}</aside>}
      </div>
    </motion.div>
  );
}