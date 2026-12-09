import { motion } from "framer-motion";
import { itemVariants } from "./animations";

export default function FormHint({ title, children }) {
  return (
    <motion.div className="form-hint" variants={itemVariants}>
      <strong>{title}</strong>
      <span>{children}</span>
    </motion.div>
  );
}