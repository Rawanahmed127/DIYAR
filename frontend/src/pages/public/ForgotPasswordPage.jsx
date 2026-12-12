import { useState } from "react";
import { forgotPassword } from "../../services/authApi";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import BackLink from "../../components/auth/BackLink";
import AuthHeader from "../../components/auth/AuthHeader";
import FormField from "../../components/auth/FormField";
import SubmitButton from "../../components/auth/SubmitButton";
import FormNote from "../../components/auth/FormNote";
import FormHint from "../../components/auth/FormHint";
import AuthFooterLink from "../../components/auth/AuthFooterLink";
import { panelVariants } from "../../components/auth/animations";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email);
      navigate("/verify-code", { state: { email } });
    } catch (err) {
      setError(err.message);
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
      <BackLink to="/login">العودة لتسجيل الدخول</BackLink>

      <AuthHeader
        eyebrow="استعادة الحساب · الخطوة 1 من 3"
        title="نسيت كلمة المرور؟"
        subtitle="لا تقلق، سنساعدك على العودة. أدخل البريد الإلكتروني المرتبط بحسابك."
      />

      <FormField
        label="البريد الإلكتروني"
        id="email"
        type="email"
        placeholder="mariam@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      {error && <p className="auth-form__demo auth-form__demo--err" role="alert">{error}</p>}
      <SubmitButton loading={loading}>إرسال رمز التحقق</SubmitButton>

      <FormNote>إذا كان البريد مرتبطًا بحساب، سنرسل إليه رمزًا لاستعادة كلمة المرور.</FormNote>

      <FormHint title="استعد حسابك بأمان">
        الرمز صالح لفترة قصيرة، ولا تشاركه مع أي شخص حتى لو قال إنه من فريق ديار.
      </FormHint>

      <AuthFooterLink text="تذكرت كلمة المرور؟" linkText="سجّل الدخول" to="/login" />
    </motion.form>
  );
}