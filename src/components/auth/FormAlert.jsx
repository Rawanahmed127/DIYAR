import { motion } from "framer-motion";
import { itemVariants } from "./animations";

export default function FormAlert({ tone = "danger", title, children }) {
  return (
    <motion.div className={`form-alert form-alert--${tone}`} role="alert" variants={itemVariants}>
      <strong>{title}</strong>
      <span>{children}</span>
    </motion.div>
  );
}