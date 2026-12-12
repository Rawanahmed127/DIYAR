import LOGO_SRC from "../../assets/diyar-logo-inline-2b777cbd.png";
import Navbar from "../../components/public/Navbar";
import { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/public/Footer";
import "../../styles/pages.css";
import { post } from "../../services/api";

const css = `

.dy-root {
  --green: #183a30;
  --green-dark: #12302a;
  --ink: #12302a;
  --muted: #6b706c;
  --bg: #f9f9f5;
  --surface: #ffffff;
  --border: #e2e4de;
  --footer-bg: #edefe8;
  font-family: "IBM Plex Sans Arabic", system-ui, sans-serif;
  background: var(--bg);
  color: var(--ink);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.dy-root *, .dy-root *::before, .dy-root *::after { box-sizing: border-box; }
.dy-container { width: 100%; max-width: 1440px; margin: 0 auto; padding: 0 64px; }

/* Header */
.dy-header { background: var(--surface); border-bottom: 1px solid var(--border); }
.dy-header-inner { display: flex; align-items: center; justify-content: space-between; height: 86px; }
.dy-logo { display: inline-flex; text-decoration: none; }
.dy-nav { display: flex; gap: 40px; }
.dy-header-inner { gap: 24px; }
.dy-nav a, .dy-btn, .dy-fav { white-space: nowrap; }
.dy-nav a { color: var(--ink); text-decoration: none; font-size: 15px; font-weight: 500; }
.dy-nav a:hover { color: var(--green); text-decoration: underline; text-underline-offset: 6px; }
.dy-actions { display: flex; align-items: center; gap: 16px; }
.dy-fav { display: flex; align-items: center; gap: 10px; background: none; border: 0; font: inherit; font-size: 15px; font-weight: 500; color: var(--ink); cursor: pointer; margin-inline-end: 12px; }
.dy-btn { font: inherit; font-weight: 700; font-size: 15px; border-radius: 10px; cursor: pointer; padding: 0 28px; height: 48px; transition: background .15s, border-color .15s; }
.dy-btn-outline { background: var(--surface); color: var(--green); border: 1px solid var(--border); }
.dy-btn-outline:hover { border-color: var(--green); }
.dy-btn-solid { background: var(--green); color: #fff; border: 1px solid var(--green); }
.dy-btn-solid:hover { background: var(--green-dark); }

/* Main */
.dy-main { flex: 1; padding: 72px 0 80px; }
.dy-title { font-size: 39px; font-weight: 800; line-height: 1.2; margin: 0 0 40px; color: var(--ink); }
.dy-sub { font-size: 17px; color: var(--muted); margin: 0 0 48px; }
.dy-form { display: flex; flex-direction: column; gap: 28px; }
.dy-field { display: flex; flex-direction: column; gap: 14px; }
.dy-label { font-size: 15px; font-weight: 700; color: var(--ink); }
.dy-input, .dy-textarea {
  width: 100%; font: inherit; font-size: 15px; color: var(--ink);
  background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
  padding: 0 28px; height: 80px; outline: none; transition: border-color .15s, box-shadow .15s;
}
.dy-textarea { height: 140px; padding: 24px 28px; resize: vertical; }
.dy-input::placeholder, .dy-textarea::placeholder { color: #8c918d; }
.dy-input:focus, .dy-textarea:focus { border-color: var(--green); box-shadow: 0 0 0 3px rgba(26, 66, 56, .15); }
.dy-input[dir="ltr"] { text-align: right; }
.dy-submit { width: 100%; height: 72px; margin-top: 4px; font-size: 15px; border-radius: 10px; }
.dy-submit:disabled { opacity: .7; cursor: default; }
.dy-status { margin: 0; font-size: 15px; font-weight: 500; color: var(--green); }

.dy-privacy { margin-top: 40px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 36px 42px 40px; }
.dy-privacy h2 { margin: 0 0 18px; font-size: 26px; font-weight: 800; color: var(--ink); }
.dy-privacy p { margin: 0; font-size: 15px; line-height: 1.8; color: var(--muted); }

/* Footer */
.dy-footer { background: var(--footer-bg); padding: 40px 0 36px; }
.dy-footer-top { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
.dy-brand { display: flex; align-items: center; gap: 28px; }
.dy-tagline { color: var(--muted); font-size: 15px; }
.dy-footer-links { display: flex; gap: 40px; padding-inline-end: 24px; }
.dy-footer-links a { color: var(--ink); text-decoration: none; font-size: 15px; }
.dy-footer-links a:hover { text-decoration: underline; text-underline-offset: 5px; }
.dy-footer-bottom { display: flex; justify-content: space-between; margin-top: 44px; font-size: 14px; color: var(--muted); flex-wrap: wrap; gap: 12px; }

/* Focus */
.dy-root a:focus-visible, .dy-root button:focus-visible { outline: 3px solid rgba(26, 66, 56, .35); outline-offset: 3px; border-radius: 8px; }

/* Responsive */
@media (max-width: 1250px) {
  .dy-fav span { display: none; }
  .dy-nav { gap: 24px; }
}
@media (max-width: 1100px) {
  .dy-nav { gap: 24px; }
  .dy-fav span { display: none; }
}
@media (max-width: 900px) {
  .dy-container { padding: 0 24px; }
  .dy-nav { display: none; }
  .dy-header-inner { height: 72px; }
  .dy-logo img { height: 44px !important; }
  .dy-fav span { display: none; }
  .dy-btn { padding: 0 18px; height: 44px; font-size: 14px; }
  .dy-main { padding: 48px 0 56px; }
  .dy-title { font-size: 30px; margin-bottom: 24px; }
  .dy-sub { font-size: 15px; margin-bottom: 32px; }
  .dy-input { height: 64px; font-size: 15px; padding: 0 20px; }
  .dy-textarea { padding: 18px 20px; font-size: 15px; }
  .dy-privacy { padding: 24px; }
  .dy-privacy h2 { font-size: 21px; }
  .dy-privacy p { font-size: 15px; }
  .dy-footer-top, .dy-brand { flex-direction: column; align-items: flex-start; }
  .dy-footer-links { gap: 24px; padding: 0; flex-wrap: wrap; }
}
@media (prefers-reduced-motion: reduce) {
  .dy-root * { transition: none !important; }
}
`;

export const HeartIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#183a30" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.9 3.6 4.8 6.8 4.8c2 0 3.6 1.1 5.2 3.1 1.6-2 3.2-3.1 5.2-3.1 3.2 0 5.1 3.1 4 6.3-1.7 4.8-9.2 9.4-9.2 9.4z" />
  </svg>
);

// اللوجو متضمّن هنا كـ base64 عشان يشتغل من غير أي إعداد

export const Logo = ({ height = 56 }) => (
  <a href="/" className="dy-logo" aria-label="ديار">
    <img src={LOGO_SRC} alt="Diyar" style={{ height, width: "auto", display: "block" }} />
  </a>
);

export const NAV_LINKS = [
  { label: "شراء", href: "/buy" },
  { label: "إيجار", href: "/rent" },
  { label: "ابحث عن وكيل", href: "/agents" },
  { label: "عن ديار", href: "/about" },
];

const FOOTER_LINKS = [
  { label: "من نحن", href: "/about" },
  { label: "تواصل معنا", href: "/contact" },
  { label: "الخصوصية", href: "/privacy" },
  { label: "الشروط", href: "/terms" },
];

export default function ContactPage({ onSuccess }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await post("/contact", form);
      setStatus("sent");
      setForm({ name: "", email: "", subject: "", message: "" });
      onSuccess?.(form); // يودّي لصفحة "رسالتك وصلت"
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="dy-root" dir="rtl" lang="ar">
      <style>{css}</style>

      <Navbar />

      <main className="dy-main">
        <div className="dy-container">
          <h1 className="dy-title">نتكلم عن خطوتك القادمة.</h1>
          <p className="dy-sub">استفسار عن حسابك أو إعلانك؟ أرسل رسالة لفريق ديار.</p>

          <form className="dy-form" onSubmit={onSubmit}>
            <div className="dy-field">
              <label className="dy-label" htmlFor="name">الاسم الكامل</label>
              <input id="name" name="name" className="dy-input" type="text" placeholder="مريم أحمد" value={form.name} onChange={onChange} required autoComplete="name" />
            </div>

            <div className="dy-field">
              <label className="dy-label" htmlFor="email">البريد الإلكتروني</label>
              <input id="email" name="email" className="dy-input" dir="ltr" type="email" placeholder="mariam@example.com" value={form.email} onChange={onChange} required autoComplete="email" />
            </div>

            <div className="dy-field">
              <label className="dy-label" htmlFor="subject">موضوع الرسالة</label>
              <input id="subject" name="subject" className="dy-input" type="text" placeholder="مساعدة في استخدام المنصة" value={form.subject} onChange={onChange} required />
            </div>

            <div className="dy-field">
              <label className="dy-label" htmlFor="message">رسالتك</label>
              <textarea id="message" name="message" className="dy-textarea" placeholder="مرحبًا، أحتاج مساعدة في متابعة طلبي." value={form.message} onChange={onChange} required />
            </div>

            <button type="submit" className="dy-btn dy-btn-solid dy-submit" disabled={status === "sending"}>
              {status === "sending" ? "جارٍ الإرسال..." : "إرسال الرسالة"}
            </button>

            <div aria-live="polite">
              {status === "sent" && <p className="dy-status">تم إرسال رسالتك. سيرد عليك فريق ديار قريبًا.</p>}
              {status === "error" && <p className="dy-status" style={{ color: "#a33" }}>تعذّر إرسال الرسالة. حاول مرة أخرى.</p>}
            </div>
          </form>

          <section className="dy-privacy">
            <h2>خصوصيتك مهمة</h2>
            <p>لا ترسل كلمة المرور أو رمز التحقق أو بيانات الدفع. للاستفسار عن عقار محدد، تواصل مع المالك من صفحة العقار.</p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}