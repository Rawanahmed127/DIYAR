import AuthSuccess from "../../components/auth/AuthSuccess";
import SecondaryLink from "../../components/auth/SecondaryLink";
import FormHint from "../../components/auth/FormHint";

export default function PasswordUpdatedPage() {
  return (
    <AuthSuccess
      mark="plain"
      eyebrow="تم تأمين حسابك"
      title="كلمة مرورك اتغيّرت بنجاح."
      subtitle="يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة ومتابعة رحلتك مع ديار."
    >
      <SecondaryLink to="/login" variant="primary">تسجيل الدخول</SecondaryLink>
      <FormHint title="حسابك أصبح أكثر أمانًا">
        إن لم تكن أنت من غيّر كلمة المرور، تواصل معنا فورًا.
      </FormHint>
    </AuthSuccess>
  );
}