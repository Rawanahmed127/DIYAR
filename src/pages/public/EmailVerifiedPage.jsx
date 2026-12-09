import { useLocation } from "react-router-dom";
import AuthSuccess from "../../components/auth/AuthSuccess";
import SecondaryLink from "../../components/auth/SecondaryLink";
import FormHint from "../../components/auth/FormHint";
import AuthFooterLink from "../../components/auth/AuthFooterLink";

export default function EmailVerifiedPage() {
  const { state } = useLocation();

  return (
    <AuthSuccess
      mark="circle"
      eyebrow="تم التأكيد بنجاح"
      title="بريدك أصبح موثّقًا"
      subtitle="تم تأكيد بريدك الإلكتروني، وحسابك جاهز لبداية جديدة."
      email={state?.email}
    >
      <SecondaryLink to="/login" variant="primary">تسجيل الدخول</SecondaryLink>
      <FormHint title="كل شيء جاهز لبداية جديدة">
        احفظ العقارات التي تحبها وتواصل مع الملاك والوكلاء مباشرة.
      </FormHint>
      <AuthFooterLink text="تحتاج إلى مساعدة؟" linkText="تواصل معنا" to="/contact" />
    </AuthSuccess>
  );
}