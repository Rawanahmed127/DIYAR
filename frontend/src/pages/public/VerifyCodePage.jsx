import VerifyCodeForm from "../../components/auth/VerifyCodeForm";

const config = {
  purpose: "reset",
  eyebrow: "استعادة الحساب · الخطوة 2 من 3",
  backTo: "/forgot-password",
  backLabel: "تغيير البريد الإلكتروني",
  missingRedirect: "/forgot-password",
  next: "/reset-password",
  hintTitle: "خطوة واحدة نحو حسابك",
  hintText: "بعد التحقق من الرمز ستتمكن من تعيين كلمة مرور جديدة. الرمز صالح لمدة 10 دقائق.",
};

export default function VerifyCodePage() {
  return <VerifyCodeForm config={config} />;
}