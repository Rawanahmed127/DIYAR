import { motion } from "framer-motion";
import { itemVariants } from "./animations";

export default function FormNote({ children }) {
  return (
    <motion.p className="auth-note" variants={itemVariants}>
      {children}
    </motion.p>
  );
}