import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { itemVariants } from "./animations";

// variant: "secondary" (أبيض) | "primary" (أخضر)
export default function SecondaryLink({ to, children, variant = "secondary" }) {
  return (
    <motion.div variants={itemVariants}>
      <Link to={to} className={`btn-${variant}`}>
        {children}
      </Link>
    </motion.div>
  );
}