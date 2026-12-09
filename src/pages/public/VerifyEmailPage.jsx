import VerifyCodeForm from "../../components/auth/VerifyCodeForm";

const config = {
  purpose: "signup",
  eyebrow: "إنشاء الحساب · تأكيد البريد",
  backTo: "/register",
  backLabel: "تغيير البريد الإلكتروني",
  missingRedirect: "/register",
  next: "/email-verified",
  hintTitle: "خطوة واحدة وتبدأ",
  hintText: "بعد تأكيد بريدك يصبح حسابك جاهزًا. الرمز صالح لمدة 10 دقائق.",
};

export default function VerifyEmailPage() {
  return <VerifyCodeForm config={config} />;
}