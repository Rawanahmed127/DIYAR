import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "../../components/auth/AuthHeader";
import FormField from "../../components/auth/FormField";
import PasswordField from "../../components/auth/PasswordField";
import SubmitButton from "../../components/auth/SubmitButton";
import AuthFooterLink from "../../components/auth/AuthFooterLink";
import { panelVariants, itemVariants } from "../../components/auth/animations";
import FormHint from "../../components/auth/FormHint";
import { registerBuyer, registerOwnerApi } from "../../services/authApi";

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [params] = useSearchParams();
  const [role, setRole] = useState(
    params.get("role") === "owner" ? "owner" : "buyer",
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setErrors({ confirmPassword: "كلمتا المرور غير متطابقتين" });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await (role === "owner" ? registerOwnerApi : registerBuyer)(form);
      navigate("/login", {
        state: {
          notice:
            role === "owner"
              ? "تم استلام طلبك كبائع. هتقدر تدخل بعد ما الإدارة تفعّل حسابك."
              : "تم إنشاء حسابك، سجّل الدخول.",
        },
      });
    } catch (err) {
      setErrors({ email: err.message });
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
        eyebrow="حساب جديد"
        title="انشاء حساب جديد"
        subtitle="خطوات بسيطة تفصلك عن بيت احلامك!"
      />

      <motion.div
        className="auth-role"
        role="group"
        aria-label="نوع الحساب"
        variants={itemVariants}
      >
        <button
          type="button"
          aria-pressed={role === "buyer"}
          onClick={() => setRole("buyer")}
        >
          مشتري / مستأجر
        </button>
        <button
          type="button"
          aria-pressed={role === "owner"}
          onClick={() => setRole("owner")}
        >
          بائع
        </button>
      </motion.div>
      {role === "owner" && (
        <FormHint title="حساب بائع">
          بعد تأكيد بريدك، حسابك بيستنى موافقة الإدارة عشان تقدر تنشر إعلاناتك.
          لحد وقتها تتصفح كمشتري.
        </FormHint>
      )}

      <motion.div className="auth-form__row" variants={itemVariants}>
        <FormField
          label="الاسم الاول"
          id="firstName"
          value={form.firstName}
          onChange={handleChange}
          required
        />
        <FormField
          label="الاسم الاخير"
          id="lastName"
          value={form.lastName}
          onChange={handleChange}
          required
        />
      </motion.div>

      <FormField
        label="البريد الالكتروني"
        id="email"
        type="email"
        placeholder="Gmm@lg.com"
        value={form.email}
        onChange={handleChange}
        required
      />
      <PasswordField
        label="كلمة المرور"
        id="password"
        placeholder="••••••••"
        value={form.password}
        onChange={handleChange}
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

      <SubmitButton loading={loading}>إنشاء حساب</SubmitButton>
      <FormHint title="كلمة مرور قوية">
        استخدم 8 أحرف على الأقل، مع حروف وأرقام.
      </FormHint>
      <AuthFooterLink
        text="لديك حساب بالفعل؟"
        linkText="تسجيل الدخول!"
        to="/login"
      />
    </motion.form>
  );
}
