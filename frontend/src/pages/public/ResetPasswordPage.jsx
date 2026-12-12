import { useState } from "react";
import { resetPassword } from "../../services/authApi";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AuthHeader from "../../components/auth/AuthHeader";
import PasswordField from "../../components/auth/PasswordField";
import FormHint from "../../components/auth/FormHint";
import SubmitButton from "../../components/auth/SubmitButton";
import SecondaryLink from "../../components/auth/SecondaryLink";
import { panelVariants } from "../../components/auth/animations";

export default function ResetPasswordPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (!state?.email || !state?.code) return <Navigate to="/forgot-password" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.password.length < 8 || !/[A-Za-z\u0600-\u06FF]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = "استخدم 8 أحرف على الأقل، مع حروف وأرقام";
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = "كلمتا المرور غير متطابقتين";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await resetPassword({ email: state.email, code: state.code, ...form });
      navigate("/password-updated", { replace: true });
    } catch (err) {
      if (err.data?.reason) return navigate("/forgot-password", { replace: true });
      setErrors({ password: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      className="auth-form"
      onSubmit={handleSubmit}
      variants={panelVariants}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <AuthHeader
        eyebrow="استعادة الحساب · الخطوة 3 من 3"
        title="كلمة جديدة. بداية آمنة."
        subtitle="اختر كلمة مرور مختلفة عن كلمات المرور السابقة."
      />

      <PasswordField
        label="كلمة المرور الجديدة"
        id="password"
        placeholder="••••••••"
        value={form.password}
        onChange={handleChange}
        error={errors.password}
        required
      />
      <PasswordField
        label="تأكيد كلمة المرور"
        id="confirmPassword"
        placeholder="••••••••"
        value={form.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        required
      />

      <FormHint title="كلمة مرور قوية">استخدم 8 أحرف على الأقل، مع حروف وأرقام.</FormHint>

      <SubmitButton loading={loading}>حفظ كلمة المرور</SubmitButton>
      <SecondaryLink to="/login">العودة لتسجيل الدخول</SecondaryLink>
    </motion.form>
  );
}