import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, MapPin, CalendarCheck, MessageSquare, Check, ShieldCheck, BellRing, Video, Handshake } from "lucide-react";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import PropertyCard from "../../components/public/PropertyCard";
import { CITIES, DEALS, usePublished, TYPES } from "../../data/properties";
import heroImg from "../../assets/Modern-villa.png";
import "../../styles/landing.css";
import "../../styles/property.css";

const STEPS = [
  [Search, "ابحث بالتفاصيل اللي تهمك", "حدد المنطقة والسعر وعدد الغرف، واحفظ بحثك لتصلك التنبيهات بالعقارات الجديدة."],
  [CalendarCheck, "احجز معاينة", "اختار الموعد المناسب لك، سواء معاينة بالحضور أو مكالمة فيديو."],
  [MessageSquare, "تواصل مع المالك مباشرة", "اسأل واتفق على التفاصيل من غير وسطاء، وتابع كل ردودك في مكان واحد."],
];

const WHY = [
  [ShieldCheck, "إعلانات مراجعة", "كل إعلان يمر على فريق المراجعة قبل نشره."],
  [Handshake, "تواصل مباشر", "تتكلم مع المالك نفسه بدون وسيط."],
  [BellRing, "تنبيهات تهمك", "احفظ بحثك ويوصلك كل عقار جديد يطابقه."],
  [Video, "معاينة بالطريقة اللي تناسبك", "بالحضور أو بمكالمة فيديو."],
];

// ظهور هادي للأقسام وقت التمرير
const Reveal = ({ children, delay = 0 }) => (
  <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5, delay, ease: "easeOut" }}>
    {children}
  </motion.div>
);

export default function LandingPage() {
  const navigate = useNavigate();
  const all = usePublished();
  const [deal, setDeal] = useState("sale");
  const featured = all.filter((p) => p.featured);

  const search = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const q = new URLSearchParams({ deal });
    ["city", "type"].forEach((k) => f.get(k) && q.set(k, f.get(k)));
    navigate(`/properties?${q}`);
  };

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <div className="lp">
        <header className="lp-hero">
          <div className="lp__wrap">
            <div className="lp-hero__grid">
              <div>
                <span className="lp-hero__eyebrow">عقارات للبيع والإيجار في مصر</span>
                <h1>ابحث عن البيت المناسب لك، بخطوات واضحة</h1>
                <p>تصفح عقارات موثقة من ملاك حقيقيين، واحجز معاينتك وتابع استفساراتك من حساب واحد.</p>
                <form className="lp-search" onSubmit={search}>
                  <div className="lp-search__tabs" role="tablist">
                    {Object.entries(DEALS).map(([k, v]) => (
                      <button type="button" key={k} role="tab" aria-selected={deal === k} className={deal === k ? "on" : ""} onClick={() => setDeal(k)}>{v}</button>
                    ))}
                  </div>
                  <div className="lp-search__row">
                    <select name="city" aria-label="المنطقة" defaultValue=""><option value="">كل المناطق</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
                    <select name="type" aria-label="نوع العقار" defaultValue=""><option value="">كل الأنواع</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <button className="go" type="submit"><Search size={18} /> ابحث عن عقار</button>
                  </div>
                </form>
              </div>
              <motion.div className="lp-hero__img" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: "easeOut" }}><img src={heroImg} alt="فيلا حديثة بحديقة" /></motion.div>
            </div>
            <div className="lp-stats">
              {[["+1,200", "عقار منشور"], ["+450", "مالك ووكيل"], ["6", "مناطق رئيسية"], ["48 ساعة", "متوسط مراجعة الإعلان"]].map(([n, l]) => (
                <div key={l}><strong>{n}</strong><span>{l}</span></div>
              ))}
            </div>
          </div>
        </header>

        <section>
          <div className="lp__wrap">
            <h2>تصفح حسب المنطقة</h2>
            <p className="lead">اختار المنطقة اللي تحب تسكن فيها.</p>
            <div className="lp-cities">
              {CITIES.map((c) => <Link key={c} to={`/properties?city=${encodeURIComponent(c)}`}><MapPin size={14} style={{ marginInlineEnd: 6, verticalAlign: -2 }} />{c}</Link>)}
            </div>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="lp__wrap">
            <div className="lp__head">
              <div><h2>عقارات مميزة</h2><p className="lead">اختيارات حديثة من الملاك.</p></div>
              <Link className="more" to="/properties">عرض كل العقارات</Link>
            </div>
            <div className="lp-grid">{featured.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="lp__wrap">
            <h2>إزاي تشتغل ديار</h2>
            <p className="lead">من البحث لحد الاتفاق، في ثلاث خطوات.</p>
            <div className="lp-steps">
              {STEPS.map(([Icon, t, d]) => <div className="lp-step" key={t}><i><Icon size={22} /></i><h3>{t}</h3><p>{d}</p></div>)}
            </div>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="lp__wrap">
            <Reveal>
              <h2>ليه ديار؟</h2>
              <p className="lead">بحث أبسط وتجربة أوضح للمشتري والمالك.</p>
            </Reveal>
            <div className="lp-why">
              {WHY.map(([Icon, t, d], i) => (
                <Reveal key={t} delay={i * 0.08}><div className="lp-why__item"><Icon size={24} /><h3>{t}</h3><p>{d}</p></div></Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-owner lp-owner-wrap">
          <div className="lp__wrap">
            <div className="lp-owner__box">
              <div>
                <h2>عندك عقار للبيع أو الإيجار؟</h2>
                <p>أضف إعلانك في دقائق، ويتم نشره بعد مراجعة الإدارة.</p>
                <Link className="lp-btn" to="/add-property">أضف عقارك</Link>
              </div>
              <ul>
                {["تابع المشاهدات والاستفسارات من لوحة واحدة", "استقبل طلبات المعاينة ورد عليها بسهولة", "عدّل إعلانك أو أوقفه في أي وقت"].map((t) => <li key={t}><Check size={18} />{t}</li>)}
              </ul>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
