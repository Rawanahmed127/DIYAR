import VILLA_SRC from "../../assets/villa-hero-0754e448.jpg";
import Navbar from "../../components/public/Navbar";
import { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/public/Footer";
import "../../styles/pages.css";
// صورة الفيلا متضمّنة هنا كـ base64

const css = `

.dr-root {
  --green: #183a30;
  --green-dark: #12302a;
  --ink: #12302a;
  --muted: #6b706c;
  --bg: #f9f9f5;
  --surface: #ffffff;
  --border: #e2e4de;
  --tab-bg: #eef0ea;
  font-family: "IBM Plex Sans Arabic", system-ui, sans-serif;
  background: var(--bg);
  color: var(--ink);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.dr-root *, .dr-root *::before, .dr-root *::after { box-sizing: border-box; }

/* Header */
.dr-header { background: var(--surface); border-bottom: 1px solid var(--border); }
.dr-header-inner { display: flex; align-items: center; justify-content: space-between; height: 86px; padding: 0 64px; max-width: 1440px; margin: 0 auto; gap: 24px; }
.dr-logo { display: inline-flex; text-decoration: none; }
.dr-nav { display: flex; gap: 40px; }
.dr-nav a, .dr-btn, .dr-fav { white-space: nowrap; }
.dr-nav a { color: var(--ink); text-decoration: none; font-size: 15px; font-weight: 500; }
.dr-nav a:hover { color: var(--green); text-decoration: underline; text-underline-offset: 6px; }
.dr-actions { display: flex; align-items: center; gap: 16px; }
.dr-fav { display: flex; align-items: center; gap: 10px; background: none; border: 0; font: inherit; font-size: 15px; font-weight: 500; color: var(--ink); cursor: pointer; margin-inline-end: 12px; }

.dr-btn { font: inherit; font-weight: 700; font-size: 15px; border-radius: 10px; cursor: pointer; padding: 0 28px; height: 48px; transition: background .15s, border-color .15s; display: inline-flex; align-items: center; justify-content: center; }
.dr-btn-outline { background: var(--surface); color: var(--green); border: 1px solid var(--border); }
.dr-btn-outline:hover { border-color: var(--green); }
.dr-btn-solid { background: var(--green); color: #fff; border: 1px solid var(--green); }
.dr-btn-solid:hover { background: var(--green-dark); }

/* Main */
.dr-main { flex: 1; display: grid; grid-template-columns: 46fr 54fr; gap: 32px; padding: 24px 32px 32px; width: 100%; max-width: 1440px; margin: 0 auto; }

/* Hero */
.dr-hero { position: relative; border-radius: 28px; overflow: hidden; min-height: 860px; color: #fff; display: flex; flex-direction: column; justify-content: space-between; padding: 56px 44px 64px; background: linear-gradient(180deg, #5a6c8a 0%, #3b5a56 45%, #183a30 100%); }
.dr-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center bottom; }
.dr-hero > *:not(img) { position: relative; z-index: 1; }
.dr-hero-tag { font-size: 14px; font-weight: 700; margin: 0; }
.dr-hero h2 { font-size: 32px; line-height: 1.3; font-weight: 800; margin: 0 0 40px; }
.dr-hero p { font-size: 15px; line-height: 1.9; margin: 0; }

/* Form side */
.dr-content { display: flex; justify-content: center; padding: 16px 24px 24px; }
.dr-card { width: 100%; max-width: 480px; }
.dr-eyebrow { font-size: 14px; font-weight: 700; color: var(--muted); margin: 0 0 22px; }
.dr-title { font-size: 36px; font-weight: 800; line-height: 1.2; margin: 0 0 22px; }
.dr-lead { font-size: 15px; color: var(--muted); margin: 0 0 34px; }

.dr-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: var(--tab-bg); border-radius: 12px; padding: 5px; }
.dr-tab { font: inherit; font-size: 15px; font-weight: 700; height: 44px; border-radius: 9px; border: 0; cursor: pointer; background: var(--surface); color: var(--green); transition: background .15s, color .15s; }
.dr-tab[aria-selected="true"] { background: var(--green); color: #fff; }
.dr-role-note { font-size: 14px; color: var(--muted); margin: 14px 0 34px; }

.dr-form { display: flex; flex-direction: column; gap: 22px; }
.dr-field { display: flex; flex-direction: column; gap: 12px; }
.dr-label { font-size: 14px; font-weight: 700; }
.dr-input-wrap { position: relative; }
.dr-input { width: 100%; font: inherit; font-size: 15px; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 0 22px; height: 52px; outline: none; transition: border-color .15s, box-shadow .15s; }
.dr-input::placeholder { color: #8c918d; }
.dr-input:focus { border-color: var(--green); box-shadow: 0 0 0 3px rgba(26,66,56,.15); }
.dr-input[aria-invalid="true"] { border-color: #b3402e; }
.dr-input.ltr { direction: ltr; text-align: left; padding-inline-start: 22px; }
.dr-input.has-toggle { padding-left: 76px; }
.dr-toggle { position: absolute; top: 0; bottom: 0; left: 20px; background: none; border: 0; font: inherit; font-size: 14px; font-weight: 700; color: var(--green); cursor: pointer; }
.dr-hint { font-size: 13px; color: var(--muted); margin: -4px 0 0; }
.dr-error { font-size: 13px; color: #b3402e; margin: 0; }

.dr-check { display: flex; align-items: center; gap: 12px; font-size: 14px; color: var(--ink); margin-top: 6px; }
.dr-check input { width: 22px; height: 22px; accent-color: var(--green); margin: 0; flex-shrink: 0; }
.dr-check a { color: var(--green); font-weight: 700; text-underline-offset: 3px; }

.dr-submit { width: 100%; height: 56px; font-size: 15px; margin-top: 8px; }
.dr-submit:disabled { opacity: .7; cursor: default; }
.dr-note { font-size: 14px; color: var(--muted); margin: 6px 0 0; }
.dr-login { display: flex; justify-content: center; gap: 28px; margin-top: 36px; font-size: 15px; color: var(--muted); }
.dr-login a { color: var(--green); font-weight: 800; text-decoration: none; }
.dr-login a:hover { text-decoration: underline; text-underline-offset: 4px; }

.dr-root a:focus-visible, .dr-root button:focus-visible { outline: 3px solid rgba(26,66,56,.35); outline-offset: 3px; }

@media (max-width: 1100px) {
  .dr-fav span { display: none; }
  .dr-nav { gap: 24px; }
}
@media (max-width: 900px) {
  .dr-header-inner { height: 72px; padding: 0 20px; }
  .dr-nav { display: none; }
  .dr-btn { padding: 0 18px; height: 44px; font-size: 14px; }
  .dr-main { grid-template-columns: 1fr; padding: 16px; gap: 24px; }
  .dr-hero { min-height: 380px; padding: 32px 24px; order: 2; }
  .dr-hero h2 { font-size: 24px; }
  .dr-content { order: 1; padding: 8px 0; }
  .dr-title { font-size: 32px; }
}
`;

const ROLES = [
  { id: "seeker", label: "أبحث عن بيت", note: "حساب باحث عن عقار" },
  { id: "owner", label: "أضف عقارك", note: "حساب مالك عقار" },
];

export default function OwnerRegisterPage({
  defaultRole = "owner",
  imageSrc = VILLA_SRC,
  onSubmit = async () => {},
}) {
  const [role, setRole] = useState(defaultRole);
  const [form, setForm] = useState({ name: "", email: "", password: "", agree: false });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const roleNote = ROLES.find((r) => r.id === role)?.note;

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "أدخل اسمك الكامل";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "أدخل بريدًا إلكترونيًا صحيحًا";
    if (form.password.length < 8 || !/\d/.test(form.password)) er.password = "استخدم 8 أحرف على الأقل، تتضمن رقمًا.";
    if (!form.agree) er.agree = "يجب الموافقة على الشروط وسياسة الخصوصية";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      await onSubmit({ role, name: form.name, email: form.email, password: form.password });
    } catch (err) {
      setErrors({ form: err.message || "تعذّر إنشاء الحساب. حاول مرة أخرى." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dr-root" dir="rtl" lang="ar">
      <style>{css}</style>

      <Navbar />

      <main className="dr-main">
        <section className="dr-hero" aria-label="الأماكن الجميلة">
          {imageSrc && <img src={imageSrc} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />}
          <p className="dr-hero-tag">مكان لبدايتك الجديدة</p>
          <div>
            <h2>الأماكن الجميلة تبدأ<br />بخطوة تواصل.</h2>
            <p>اعثر على بيتك. أو اعرض عقارك.<br />خطوتك القادمة تبدأ مع دار.</p>
          </div>
        </section>

        <section className="dr-content">
          <div className="dr-card">
            <p className="dr-eyebrow">مكانك بيننا</p>
            <h1 className="dr-title">بداية جديدة.</h1>
            <p className="dr-lead">أنشئ حسابك. خطوتك القادمة تبدأ من هنا.</p>

            <div className="dr-tabs" role="tablist" aria-label="نوع الحساب">
              {ROLES.map((r) => (
                <button key={r.id} type="button" role="tab" aria-selected={role === r.id} className="dr-tab" onClick={() => setRole(r.id)}>
                  {r.label}
                </button>
              ))}
            </div>
            <p className="dr-role-note">{roleNote}</p>

            <form className="dr-form" onSubmit={handleSubmit} noValidate>
              <div className="dr-field">
                <label className="dr-label" htmlFor="name">الاسم الكامل</label>
                <input id="name" name="name" className="dr-input" type="text" placeholder="أدخل اسمك الكامل" value={form.name} onChange={onChange} autoComplete="name" aria-invalid={!!errors.name} />
                {errors.name && <p className="dr-error">{errors.name}</p>}
              </div>

              <div className="dr-field">
                <label className="dr-label" htmlFor="email">البريد الإلكتروني</label>
                <input id="email" name="email" className="dr-input ltr" type="email" placeholder="you@example.com" value={form.email} onChange={onChange} autoComplete="email" aria-invalid={!!errors.email} />
                {errors.email && <p className="dr-error">{errors.email}</p>}
              </div>

              <div className="dr-field">
                <label className="dr-label" htmlFor="password">كلمة المرور</label>
                <div className="dr-input-wrap">
                  <input id="password" name="password" className="dr-input has-toggle" type={showPass ? "text" : "password"} placeholder="أنشئ كلمة مرور قوية" value={form.password} onChange={onChange} autoComplete="new-password" aria-invalid={!!errors.password} />
                  <button type="button" className="dr-toggle" onClick={() => setShowPass((s) => !s)}>{showPass ? "إخفاء" : "إظهار"}</button>
                </div>
                {errors.password ? <p className="dr-error">{errors.password}</p> : <p className="dr-hint">استخدم 8 أحرف على الأقل. تتضمن رقمًا.</p>}
              </div>

              <div>
                <label className="dr-check">
                  <input type="checkbox" name="agree" checked={form.agree} onChange={onChange} />
                  <span>أوافق على <Link to="/terms">شروط الاستخدام</Link> و<Link to="/privacy">سياسة الخصوصية</Link>.</span>
                </label>
                {errors.agree && <p className="dr-error" style={{ marginTop: 8 }}>{errors.agree}</p>}
              </div>

              <button type="submit" className="dr-btn dr-btn-solid dr-submit" disabled={loading}>
                {loading ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب"}
              </button>
              {errors.form && <p className="dr-error">{errors.form}</p>}
              <p className="dr-note">سنرسل إليك رسالة لتأكيد بريدك الإلكتروني.</p>
            </form>

            <p className="dr-login">
              <span>لديك حساب بالفعل؟</span>
              <Link to="/login">دخول</Link>
            </p>
          </div>
        </section>
        
      </main>
       <Footer />
    </div>
  );
}