import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import "../../styles/pages.css";
import VILLA_SRC from "../../assets/villa-hero-0754e448.jpg";


const css = `

.ds-root {
  --green: #183a30;
  --green-dark: #12302a;
  --ink: #12302a;
  --muted: #6b706c;
  --bg: #f9f9f5;
  --surface: #ffffff;
  --border: #e2e4de;
  font-family: "IBM Plex Sans Arabic", system-ui, sans-serif;
  background: var(--bg);
  color: var(--ink);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.ds-root *, .ds-root *::before, .ds-root *::after { box-sizing: border-box; }

/* Header */
.ds-header { background: var(--surface); border-bottom: 1px solid var(--border); }
.ds-header-inner { display: flex; align-items: center; justify-content: space-between; height: 86px; padding: 0 64px; max-width: 1440px; margin: 0 auto; gap: 24px; }
.ds-logo { display: inline-flex; text-decoration: none; }
.ds-nav { display: flex; gap: 40px; }
.ds-nav a, .ds-btn, .ds-fav { white-space: nowrap; }
.ds-nav a { color: var(--ink); text-decoration: none; font-size: 15px; font-weight: 500; }
.ds-nav a:hover { color: var(--green); text-decoration: underline; text-underline-offset: 6px; }
.ds-actions { display: flex; align-items: center; gap: 16px; }
.ds-fav { display: flex; align-items: center; gap: 10px; background: none; border: 0; font: inherit; font-size: 15px; font-weight: 500; color: var(--ink); cursor: pointer; margin-inline-end: 12px; }

.ds-btn { font: inherit; font-weight: 700; font-size: 15px; border-radius: 10px; cursor: pointer; padding: 0 28px; height: 48px; transition: background .15s, border-color .15s; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
.ds-btn-outline { background: var(--surface); color: var(--green); border: 1px solid var(--border); }
.ds-btn-outline:hover { border-color: var(--green); }
.ds-btn-solid { background: var(--green); color: #fff; border: 1px solid var(--green); }
.ds-btn-solid:hover { background: var(--green-dark); }

/* Main */
.ds-main { flex: 1; display: grid; grid-template-columns: 46fr 54fr; gap: 32px; padding: 24px 32px 32px; width: 100%; max-width: 1440px; margin: 0 auto; }

/* Image card (first column = right side in RTL) */
.ds-hero { position: relative; border-radius: 28px; overflow: hidden; min-height: 860px; color: #fff; display: flex; flex-direction: column; justify-content: space-between; padding: 56px 44px 64px; background: linear-gradient(180deg, #5a6c8a 0%, #3b5a56 45%, #183a30 100%); }
.ds-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center bottom; }
.ds-hero > *:not(img) { position: relative; z-index: 1; }
.ds-hero-tag { font-size: 14px; font-weight: 700; margin: 0; }
.ds-hero h2 { font-size: 32px; line-height: 1.3; font-weight: 800; margin: 0 0 40px; }
.ds-hero p { font-size: 15px; line-height: 1.9; margin: 0; font-weight: 400; }

/* Content (second column) */
.ds-content { display: flex; align-items: center; justify-content: center; padding: 24px; }
.ds-card { width: 100%; max-width: 480px; }
.ds-check { width: 40px; height: 40px; margin-bottom: 48px; }
.ds-title { font-size: 36px; font-weight: 800; line-height: 1.2; margin: 0 0 40px; }
.ds-prop { font-size: 21px; font-weight: 800; margin: 0 0 20px; }
.ds-lead { font-size: 15px; color: var(--muted); margin: 0 0 34px; }
.ds-next { background: #ebefe7; border-radius: 12px; padding: 22px 24px 24px; margin-bottom: 20px; }
.ds-next h3 { margin: 0 0 10px; font-size: 15px; font-weight: 800; color: var(--green); }
.ds-next p { margin: 0; font-size: 14px; line-height: 1.7; color: var(--muted); }
.ds-cta { display: flex; flex-direction: column; gap: 16px; }
.ds-cta .ds-btn { width: 100%; height: 56px; font-size: 15px; }

.ds-root a:focus-visible, .ds-root button:focus-visible { outline: 3px solid rgba(26,66,56,.35); outline-offset: 3px; }

@media (max-width: 1100px) {
  .ds-fav span { display: none; }
  .ds-nav { gap: 24px; }
}
@media (max-width: 900px) {
  .ds-header-inner { height: 72px; padding: 0 20px; }
  .ds-nav { display: none; }
  .ds-btn { padding: 0 18px; height: 44px; font-size: 14px; }
  .ds-main { grid-template-columns: 1fr; padding: 16px; gap: 24px; }
  .ds-hero { min-height: 420px; padding: 32px 24px; order: 2; }
  .ds-hero h2 { font-size: 26px; }
  .ds-content { order: 1; padding: 16px 0; }
  .ds-title { font-size: 32px; margin-bottom: 28px; }
}
`;

const CheckIcon = () => (
  <svg
    className="ds-check"
    viewBox="0 0 40 40"
    fill="none"
    stroke="#183a30"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 22 L15 32 L35 6" />
  </svg>
);

export default function InquirySentPage({
  title = "رسالتك وصلت.",
  propertyTitle = "فيلا عصرية في بالم هيلز",
  lead = "تم إرسال استفسارك إلى عمر حسن.",
  nextTitle = "الخطوة التالية",
  nextText = "يمكنك متابعة الرد من التنبيهات. لا تحوّل أموالًا قبل معاينة العقار.",
  primaryLabel = "العودة إلى العقار",
  secondaryLabel = "احجز معاينة",
  imageSrc = VILLA_SRC, // تقدري تمرري مسار صورة تانية لأي عقار
  onBack = () => {},
  onBook = () => {},
}) {
  return (
    <div className="ds-root" dir="rtl" lang="ar">
      <style>{css}</style>

      <Navbar />

      <main className="ds-main">
        <section className="ds-hero" aria-label="بدايتك الجديدة">
          {imageSrc && (
            <img
              src={imageSrc}
              alt=""
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
          <p className="ds-hero-tag">مكان لبدايتك الجديدة</p>
          <div>
            <h2>
              بدايتك الجديدة
              <br />
              أقرب مما تتخيل.
            </h2>
            <p>
              احفظ البيوت التي تحبها.
              <br />
              وتواصل مع من يعرفونها جيدًا.
            </p>
          </div>
        </section>

        <section className="ds-content">
          <div className="ds-card" role="status">
            <CheckIcon />
            <h1 className="ds-title">{title}</h1>
            <h2 className="ds-prop">{propertyTitle}</h2>
            <p className="ds-lead">{lead}</p>

            <div className="ds-next">
              <h3>{nextTitle}</h3>
              <p>{nextText}</p>
            </div>

            <div className="ds-cta">
              <button
                type="button"
                className="ds-btn ds-btn-solid"
                onClick={onBack}
              >
                {primaryLabel}
              </button>
              <button
                type="button"
                className="ds-btn ds-btn-outline"
                onClick={onBook}
              >
                {secondaryLabel}
              </button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
