import { motion } from "framer-motion";
import { itemVariants } from "./animations";

export default function AuthHeader({ eyebrow, title, subtitle, children }) {
  return (
    <motion.header className="auth-header" variants={itemVariants}>
      {eyebrow && <span className="auth-header__eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
      {children}
    </motion.header>
  );
}