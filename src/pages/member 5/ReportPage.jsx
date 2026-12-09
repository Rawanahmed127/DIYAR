import { useState } from "react";
import { Logo, HeartIcon, NAV_LINKS } from "./ContactPage";
import { Link } from "react-router-dom";

const FOOTER_LINKS = [
  { label: "من نحن", href: "/about" },
  { label: "تواصل معنا", href: "/contact" },
  { label: "الخصوصية", href: "/privacy" },
  { label: "الشروط", href: "/terms" },
];

const css = `
@import url("https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap");

.dp-root {
  --green: #1a4238;
  --green-dark: #12302a;
  --ink: #12302a;
  --muted: #6b706c;
  --bg: #f9f9f5;
  --surface: #ffffff;
  --border: #e2e4de;
  --footer-bg: #edefe8;
  font-family: "Tajawal", system-ui, sans-serif;
  background: var(--bg);
  color: var(--ink);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.dp-root *, .dp-root *::before, .dp-root *::after { box-sizing: border-box; }
.dp-container { width: 100%; max-width: 1440px; margin: 0 auto; padding: 0 64px; }

/* Header */
.dp-header { background: var(--surface); border-bottom: 1px solid var(--border); }
.dp-header-inner { display: flex; align-items: center; justify-content: space-between; height: 86px; gap: 24px; }
.dp-logo { display: inline-flex; text-decoration: none; }
.dp-nav { display: flex; gap: 40px; }
.dp-nav a, .dp-btn, .dp-fav { white-space: nowrap; }
.dp-nav a { color: var(--ink); text-decoration: none; font-size: 17px; font-weight: 500; }
.dp-nav a:hover { color: var(--green); text-decoration: underline; text-underline-offset: 6px; }
.dp-actions { display: flex; align-items: center; gap: 16px; }
.dp-fav { display: flex; align-items: center; gap: 10px; background: none; border: 0; font: inherit; font-size: 17px; font-weight: 500; color: var(--ink); cursor: pointer; margin-inline-end: 12px; }

.dp-btn { font: inherit; font-weight: 700; font-size: 17px; border-radius: 10px; cursor: pointer; padding: 0 28px; height: 48px; transition: background .15s, border-color .15s; display: inline-flex; align-items: center; justify-content: center; }
.dp-btn-outline { background: var(--surface); color: var(--green); border: 1px solid var(--border); }
.dp-btn-outline:hover { border-color: var(--green); }
.dp-btn-solid { background: var(--green); color: #fff; border: 1px solid var(--green); }
.dp-btn-solid:hover { background: var(--green-dark); }

/* Main */
.dp-main { flex: 1; padding: 72px 0 80px; }
.dp-title { font-size: 56px; font-weight: 800; line-height: 1.2; margin: 0 0 56px; }
.dp-eyebrow { font-size: 16px; font-weight: 800; margin: 0 0 28px; }
.dp-stack { display: flex; flex-direction: column; gap: 28px; }
.dp-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 40px 28px 36px; }
.dp-card h2 { margin: 0 0 22px; font-size: 28px; font-weight: 800; padding-inline: 16px; }
.dp-card p { margin: 0; font-size: 18px; line-height: 1.8; color: var(--muted); padding-inline: 16px; }
.dp-card .dp-btn { width: 100%; height: 52px; margin-top: 30px; font-size: 16px; }
.dp-back { width: 100%; height: 52px; font-size: 16px; }

/* Footer */
.dp-footer { background: var(--footer-bg); padding: 40px 0 36px; }
.dp-footer-top { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
.dp-brand { display: flex; align-items: center; gap: 28px; }
.dp-tagline { color: var(--muted); font-size: 17px; }
.dp-footer-links { display: flex; gap: 40px; padding-inline-end: 24px; }
.dp-footer-links a { color: var(--ink); text-decoration: none; font-size: 17px; }
.dp-footer-links a:hover { text-decoration: underline; text-underline-offset: 5px; }
.dp-footer-bottom { display: flex; justify-content: space-between; margin-top: 44px; font-size: 15px; color: var(--muted); flex-wrap: wrap; gap: 12px; }

.dp-root a:focus-visible, .dp-root button:focus-visible { outline: 3px solid rgba(26,66,56,.35); outline-offset: 3px; border-radius: 8px; }

@media (max-width: 1100px) {
  .dp-fav span { display: none; }
  .dp-nav { gap: 24px; }
}
@media (max-width: 900px) {
  .dp-container { padding: 0 20px; }
  .dp-header-inner { height: 72px; }
  .dp-nav { display: none; }
  .dp-btn { padding: 0 18px; height: 44px; font-size: 15px; }
  .dp-main { padding: 48px 0 56px; }
  .dp-title { font-size: 36px; margin-bottom: 36px; }
  .dp-card { padding: 28px 12px 24px; }
  .dp-card h2 { font-size: 22px; }
  .dp-card p { font-size: 16px; }
  .dp-footer-top, .dp-brand { flex-direction: column; align-items: flex-start; }
  .dp-footer-links { gap: 24px; padding: 0; flex-wrap: wrap; }
}

/* Report form */
.dp-sub { font-size: 20px; color: var(--muted); margin: 0 0 44px; }
.dp-form { display: flex; flex-direction: column; gap: 28px; }
.dp-field { display: flex; flex-direction: column; gap: 14px; }
.dp-label { font-size: 17px; font-weight: 800; }
.dp-input, .dp-textarea { width: 100%; font: inherit; font-size: 18px; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 0 24px; height: 72px; outline: none; transition: border-color .15s, box-shadow .15s; }
.dp-textarea { height: 130px; padding: 22px 24px; resize: vertical; }
.dp-input::placeholder, .dp-textarea::placeholder { color: #8c918d; }
.dp-input:focus, .dp-textarea:focus { border-color: var(--green); box-shadow: 0 0 0 3px rgba(26,66,56,.15); }
.dp-input[dir="ltr"] { text-align: right; }
.dp-submit { width: 100%; height: 64px; font-size: 16px; }
.dp-submit:disabled { opacity: .7; cursor: default; }
.dp-status { margin: 0; font-size: 17px; font-weight: 500; color: var(--green); }
.dp-card-solo h2 { margin-bottom: 18px; }
@media (max-width: 900px) {
  .dp-sub { font-size: 16px; margin-bottom: 28px; }
  .dp-input { height: 60px; font-size: 16px; padding: 0 18px; }
  .dp-textarea { font-size: 16px; padding: 16px 18px; }
}
`;

export default function ReportPage({
  propertyTitle = "فيلا عصرية في بالم هيلز",
  propertyCode = "DAR-1042",
  onSubmitted = () => {},
  onBack = () => {},
}) {
  const [form, setForm] = useState({ reason: "", details: "", email: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      // TODO: اربطيها بالـ API بتاعك
      // await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, propertyCode }) });
      await new Promise((r) => setTimeout(r, 600));
      setStatus("sent");
      setForm({ reason: "", details: "", email: "" });
      onSubmitted(form);
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="dp-root" dir="rtl" lang="ar">
      <style>{css}</style>

      <header className="dp-header">
        <div className="dp-container dp-header-inner">
          <span className="dp-logo"><Logo /></span>
          <nav className="dp-nav" aria-label="التنقل الرئيسي">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </nav>
          <div className="dp-actions">
            <button type="button" className="dp-fav">
              <HeartIcon />
              <span>المفضلة</span>
            </button>
            <button type="button" className="dp-btn dp-btn-outline">دخول</button>
            <button type="button" className="dp-btn dp-btn-solid">أضف عقارك</button>
          </div>
        </div>
      </header>

      <main className="dp-main">
        <div className="dp-container">
          <h1 className="dp-title">ساعدنا نحافظ على تجربة آمنة.</h1>
          <p className="dp-sub">الإبلاغ عن {propertyTitle} · {propertyCode}</p>

          <form className="dp-form" onSubmit={onSubmit}>
            <div className="dp-field">
              <label className="dp-label" htmlFor="reason">سبب البلاغ</label>
              <input id="reason" name="reason" className="dp-input" type="text" placeholder="بيانات غير دقيقة في الإعلان" value={form.reason} onChange={onChange} required />
            </div>

            <div className="dp-field">
              <label className="dp-label" htmlFor="details">تفاصيل المشكلة</label>
              <textarea id="details" name="details" className="dp-textarea" placeholder="يرجى توضيح البيانات التي تحتاج إلى مراجعة." value={form.details} onChange={onChange} required />
            </div>

            <div className="dp-field">
              <label className="dp-label" htmlFor="email">بريدك للمتابعة</label>
              <input id="email" name="email" className="dp-input" dir="ltr" type="email" placeholder="mariam@example.com" value={form.email} onChange={onChange} required autoComplete="email" />
            </div>

            <button type="submit" className="dp-btn dp-btn-solid dp-submit" disabled={status === "sending"}>
              {status === "sending" ? "جارٍ الإرسال..." : "إرسال البلاغ"}
            </button>

            <div aria-live="polite">
              {status === "sent" && <p className="dp-status">تم استلام بلاغك. سنراجعه ونتواصل معك عند الحاجة.</p>}
              {status === "error" && <p className="dp-status" style={{ color: "#a33" }}>تعذّر إرسال البلاغ. حاول مرة أخرى.</p>}
            </div>

            <button type="button" className="dp-btn dp-btn-outline dp-back" onClick={onBack}>العودة إلى العقار</button>

            <section className="dp-card dp-card-solo">
              <h2>مراجعة بسرية</h2>
              <p>يراجع فريق الإدارة البلاغ ولا يشارك بيانات المبلّغ مع صاحب الإعلان.</p>
            </section>
          </form>
        </div>
      </main>

      <footer className="dp-footer">
        <div className="dp-container">
          <div className="dp-footer-top">
            <div className="dp-brand">
              <Logo />
              <span className="dp-tagline">أماكن أجمل. وحياة أفضل.</span>
            </div>
            <nav className="dp-footer-links" aria-label="روابط التذييل">
              {FOOTER_LINKS.map((l) => (
                <Link key={l.label} to={l.href}>{l.label}</Link>
              ))}
            </nav>
          </div>
          <div className="dp-footer-bottom">
            <span>© 2026 ديار. جميع الحقوق محفوظة.</span>
            <span>لخطوتك القادمة. · مصر</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
