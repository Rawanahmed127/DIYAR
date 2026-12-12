import VILLA_SRC from "../../assets/villa-hero-bdbf2249.jpg";
import Navbar from "../../components/public/Navbar";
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
  --soft: #e9efe5;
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

.dr-btn { font: inherit; font-weight: 700; font-size: 15px; border-radius: 10px; cursor: pointer; padding: 0 28px; height: 48px; text-decoration: none; transition: background .15s, border-color .15s; display: inline-flex; align-items: center; justify-content: center; }
.dr-btn-outline { background: var(--surface); color: var(--green); border: 1px solid var(--border); }
.dr-btn-outline:hover { border-color: var(--green); }
.dr-btn-solid { background: var(--green); color: #fff; border: 1px solid var(--green); }
.dr-btn-solid:hover { background: var(--green-dark); }
.dr-btn-block { width: 100%; height: 56px; font-size: 15px; }

/* Main */
.dr-main { flex: 1; display: grid; grid-template-columns: 46fr 54fr; gap: 32px; padding: 24px 32px 32px; width: 100%; max-width: 1440px; margin: 0 auto; }

/* Hero */
.dr-hero { position: relative; border-radius: 28px; overflow: hidden; min-height: 860px; color: #fff; display: flex; flex-direction: column; justify-content: space-between; padding: 56px 44px 64px; background: linear-gradient(180deg, #5a6c8a 0%, #3b5a56 45%, #183a30 100%); }
.dr-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center bottom; }
.dr-hero > *:not(img) { position: relative; z-index: 1; }
.dr-hero-tag { font-size: 14px; font-weight: 700; margin: 0; }
.dr-hero h2 { font-size: 32px; line-height: 1.3; font-weight: 800; margin: 0 0 40px; }
.dr-hero p { font-size: 15px; line-height: 1.9; margin: 0; }

/* Content side */
.dr-content { display: flex; align-items: center; justify-content: center; padding: 16px 24px 24px; }
.dr-card { width: 100%; max-width: 480px; display: flex; flex-direction: column; }
.dr-done-icon { color: var(--green); margin-bottom: 48px; }
.dr-title { font-size: 36px; font-weight: 800; line-height: 1.2; margin: 0 0 28px; }
.dr-subtitle { font-size: 19px; font-weight: 700; margin: 0 0 22px; }
.dr-lead { font-size: 15px; color: var(--muted); margin: 0 0 34px; line-height: 1.7; }
.dr-next { display: flex; flex-direction: column; gap: 10px; background: var(--soft); border-radius: 12px; padding: 22px 26px; margin-bottom: 28px; }
.dr-next strong { font-size: 15px; font-weight: 700; }
.dr-next span { font-size: 14px; color: var(--muted); }
.dr-card .dr-btn-block + .dr-btn-block { margin-top: 14px; }

.dr-root a:focus-visible, .dr-root button:focus-visible { outline: 3px solid rgba(26,66,56,.35); outline-offset: 3px; }

@media (max-width: 1100px) {
  .dr-fav span { display: none; }
  .dr-nav { gap: 24px; }
}
@media (max-width: 900px) {
  .dr-header-inner { height: 72px; padding: 0 20px; }
  .dr-nav { display: none; }
  .dr-btn { padding: 0 18px; height: 44px; font-size: 14px; }
  .dr-btn-block { height: 52px; }
  .dr-main { grid-template-columns: 1fr; padding: 16px; gap: 24px; }
  .dr-hero { min-height: 380px; padding: 32px 24px; order: 2; }
  .dr-hero h2 { font-size: 24px; }
  .dr-content { order: 1; padding: 8px 0; }
  .dr-title { font-size: 32px; }
}
`;

export default function SessionEndedPage({
  deviceName = "iPhone",
  currentBrowser = "Chrome",
  securityPath = "/settings/security",
  accountPath = "/account",
  imageSrc = VILLA_SRC,
}) {
  return (
    <div className="dr-root" dir="rtl" lang="ar">
      <style>{css}</style>

      <Navbar />

      <main className="dr-main">
        <section className="dr-hero" aria-label="الأماكن الجميلة">
          {imageSrc && <img src={imageSrc} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />}
          <p className="dr-hero-tag">مكان لبدايتك الجديدة</p>
          <div>
            <h2>بدايتك الجديدة<br />أقرب مما تتخيل.</h2>
            <p>احفظ البيوت التي تحبها.<br />وتواصل مع من يعرفونها جيدًا.</p>
          </div>
        </section>

        <section className="dr-content" role="status" aria-live="polite">
          <div className="dr-card">
            <svg className="dr-done-icon" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 34l14 14L52 14" />
            </svg>
            <h1 className="dr-title">تم تسجيل خروج الجهاز.</h1>
            <h2 className="dr-subtitle">جلسة {deviceName} انتهت</h2>
            <p className="dr-lead">لن يتمكن الجهاز المحدد من الوصول إلى حسابك دون تسجيل الدخول.</p>

            <div className="dr-next">
              <strong>الخطوة التالية</strong>
              <span>جلستك الحالية على {currentBrowser} ما زالت نشطة.</span>
            </div>

            <Link to={securityPath} className="dr-btn dr-btn-solid dr-btn-block">العودة لإعدادات الأمان</Link>
            <Link to={accountPath} className="dr-btn dr-btn-outline dr-btn-block">حسابي</Link>
          </div>
        </section>
       
      </main>
      <Footer />
    </div>
  );
}