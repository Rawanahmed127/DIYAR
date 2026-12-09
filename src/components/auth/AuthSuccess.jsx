import { motion } from "framer-motion";
import StatusMark from "./StatusMark";
import AuthHeader from "./AuthHeader";
import { panelVariants } from "./animations";

export default function AuthSuccess({ mark = "plain", eyebrow, title, subtitle, email, children }) {
  return (
    <motion.div
      className="auth-form"
      variants={panelVariants}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <StatusMark variant={mark} />
      <AuthHeader eyebrow={eyebrow} title={title} subtitle={subtitle}>
        {email && <strong className="auth-header__email"><bdi>{email}</bdi></strong>}
      </AuthHeader>
      {children}
    </motion.div>
  );
}