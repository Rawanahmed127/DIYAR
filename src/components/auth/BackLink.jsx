import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { itemVariants } from "./animations";

export default function BackLink({ to, children }) {
  return (
    <motion.div variants={itemVariants}>
      <Link to={to} className="auth-back">
        <ArrowRight size={14} />
        {children}
      </Link>
    </motion.div>
  );
}