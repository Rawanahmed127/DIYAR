import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import BackLink from "./BackLink";
import AuthHeader from "./AuthHeader";
import OtpInput from "./OtpInput";
import SubmitButton from "./SubmitButton";
import FormNote from "./FormNote";
import FormHint from "./FormHint";
import FormAlert from "./FormAlert";
import AuthFooterLink from "./AuthFooterLink";
import { panelVariants, itemVariants } from "./animations";
import { verifyCode, resendCode } from "../../services/authApi";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;
const EXPIRY_MINUTES = 10;

const formatTime = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function VerifyCodeForm({ config }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const email = state?.email;

  const [code, setCode] = useState("");
  const [status, setStatus] = useState("idle"); // idle | invalid | expired
  const [localError, setLocalError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [round, setRound] = useState(0); // بيزيد مع كل رمز جديد

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  useEffect(() => {
    const t = setTimeout(() => setStatus("expired"), EXPIRY_MINUTES * 60 * 1000);
    return () => clearTimeout(t);
  }, [round]);

  if (!email) return <Navigate to={config.missingRedirect} replace />;

  const expired = status === "expired";

  const handleResend = async () => {
    setLoading(true);
    try {
      const r = config.resend
        ? await config.resend({ email, challenge: state?.challenge })
        : await resendCode({ email, purpose: config.purpose });
      if (r && r.ok === false) return;
      setCode("");
      setStatus("idle");
      setLocalError("");
      setSeconds(RESEND_SECONDS);
      setRound((r) => r + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (expired) return handleResend();

    if (code.length < CODE_LENGTH) {
      setLocalError("أدخل الرمز المكوّن من 6 أرقام");
      return;
    }
    setLocalError("");
    setLoading(true);
    try {
      const res = config.verify
        ? await config.verify({ email, code, challenge: state?.challenge })
        : await verifyCode({ email, code, purpose: config.purpose });
      if (res.ok) {
        if (config.onSuccess) config.onSuccess(res, state);
        else navigate(config.next, { state: { email, code } });
      } else {
        setStatus(res.reason === "expired" ? "expired" : "invalid");
      }
    } finally {
      setLoading(false);
    }
  };

  const buttonLabel = expired ? "إرسال رمز جديد" : status === "invalid" ? "تحقّق مرة أخرى" : "تأكيد الرمز";

  return (
    <motion.form
      className="auth-form"
      onSubmit={handleSubmit}
      variants={panelVariants}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <BackLink to={config.backTo}>{config.backLabel}</BackLink>

      <AuthHeader
        eyebrow={config.eyebrow}
        title={expired ? "انتهت صلاحية الرمز" : "تحقّق من بريدك"}
        subtitle={
          expired
            ? `مرّت ${EXPIRY_MINUTES} دقائق على إرسال الرمز إلى`
            : "أدخل رمز التحقق المكوّن من 6 أرقام المرسل إلى"
        }
      >
        <strong className="auth-header__email"><bdi>{email}</bdi></strong>
      </AuthHeader>

      <OtpInput
        label="رمز التحقق"
        value={code}
        onChange={(v) => { setCode(v); setLocalError(""); if (status === "invalid") setStatus("idle"); }}
        error={localError}
        invalid={status === "invalid"}
        disabled={expired}
        length={CODE_LENGTH}
      />

      {status === "invalid" && (
        <FormAlert tone="danger" title="الرمز غير صحيح">
          تأكد من الأرقام وحاول مجددًا، أو اطلب رمزًا جديدًا بعد انتهاء العد التنازلي.
        </FormAlert>
      )}
      {expired && (
        <FormAlert tone="warning" title="أرسل رمزًا جديدًا للمتابعة">
          لا يمكن استخدام الرمز المنتهي، اطلب رمزًا جديدًا وأدخله خلال {EXPIRY_MINUTES} دقائق.
        </FormAlert>
      )}

      <SubmitButton loading={loading}>{buttonLabel}</SubmitButton>

      {expired ? (
        <FormNote>قد تستغرق الرسالة دقيقة لتصل، تحقق أيضًا من البريد غير المرغوب فيه.</FormNote>
      ) : (
        <motion.div className="auth-resend" variants={itemVariants}>
          {seconds > 0 ? (
            <p>إعادة إرسال الرمز بعد <bdi dir="ltr">{formatTime(seconds)}</bdi></p>
          ) : (
            <button type="button" onClick={handleResend}>إعادة إرسال الرمز</button>
          )}
          <p>لم تصلك الرسالة؟ تحقق من البريد غير المرغوب فيه.</p>
        </motion.div>
      )}

      {status === "idle" && <FormHint title={config.hintTitle}>{config.hintText}</FormHint>}

      <AuthFooterLink text="" linkText="العودة لتسجيل الدخول" to="/login" />
    </motion.form>
  );
}