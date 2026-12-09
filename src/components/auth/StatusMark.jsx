import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { itemVariants } from "./animations";

export default function StatusMark({ variant = "plain" }) {
  return (
    <motion.div className={`status-mark status-mark--${variant}`} variants={itemVariants} aria-hidden="true">
      <Check size={variant === "circle" ? 28 : 44} strokeWidth={2.5} />
    </motion.div>
  );
}