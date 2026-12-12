import { useNavigate } from "react-router-dom";
import VerifyCodeForm from "../../components/auth/VerifyCodeForm";
import { homeFor, useAuth } from "../../context/AuthContext";
import { post } from "../../services/api";

// الخطوة 2 من تسجيل الدخول: كود OTP اتبعت على إيميل الحساب
export default function LoginOtpPage() {
  const { completeLogin } = useAuth();
  const navigate = useNavigate();

  const config = {
    purpose: "login",
    eyebrow: "تسجيل الدخول · التحقق بخطوتين",
    backTo: "/login",
    backLabel: "رجوع لتسجيل الدخول",
    missingRedirect: "/login",
    hintTitle: "حماية لحسابك",
    hintText: "بنرسل رمز تحقق على بريدك مع كل تسجيل دخول. الرمز صالح لمدة 10 دقائق.",
    verify: ({ code, challenge }) => post("/auth/login-verify", { challenge, code }),
    resend: async ({ challenge }) => {
      const r = await post("/auth/login-resend", { challenge });
      if (!r.ok) navigate("/login", { replace: true, state: { notice: "انتهت المحاولة، سجّل الدخول مرة تانية." } });
      return r;
    },
    onSuccess: (res, state) => {
      const user = completeLogin(res.token, res.user);
      navigate(state?.from || homeFor(user.role), { replace: true });
    },
  };

  return <VerifyCodeForm config={config} />;
}
