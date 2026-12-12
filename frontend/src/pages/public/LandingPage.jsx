import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ChevronDown, ArrowLeft } from "lucide-react";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import PropertyCard from "../../components/public/PropertyCard";
import { CITIES, usePublished, TYPES } from "../../data/properties";
import { useApi } from "../../services/useApi";
import { useAuth } from "../../context/AuthContext";
import heroImg from "../../assets/Modern-villa.png";
import "../../styles/landing-page.css";

// نطاقات السعر: القيمة بصيغة "أقل-أعلى" وبتتحول لـ min/max في البحث
const PRICES = {
  sale: [["", "أي سعر"], ["0-3000000", "حتى 3 مليون"], ["3000000-6000000", "من 3 إلى 6 مليون"], ["6000000-10000000", "من 6 إلى 10 مليون"], ["10000000-", "أكثر من 10 مليون"]],
  rent: [["", "أي سعر"], ["0-15000", "حتى 15 ألف"], ["15000-30000", "من 15 إلى 30 ألف"], ["30000-", "أكثر من 30 ألف"]],
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, delay, ease: "easeOut" },
});

export default function LandingPage() {
  const navigate = useNavigate();
  const all = usePublished();
  const { user } = useAuth();
  const { data: cityCounts } = useApi("/properties/cities");
  const hoods = (cityCounts || []).slice(0, 3); // أكتر 3 مدن فيها عقارات منشورة فعلًا
  const [deal, setDeal] = useState("sale");
  const [price, setPrice] = useState("");
  const picks = [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)].slice(0, 3);

  const changeDeal = (k) => {
    setDeal(k);
    setPrice("");
  };

  const search = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const q = new URLSearchParams({ deal });
    ["city", "type"].forEach((k) => f.get(k) && q.set(k, f.get(k)));
    if (price) {
      const [min, max] = price.split("-");
      if (min && min !== "0") q.set("min", min);
      if (max) q.set("max", max);
    }
    navigate(`/properties?${q}`);
  };

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <div className="lx">
        {/* ===== الهيرو ===== */}
        <header className="lx-hero">
          <div className="lx-hero__box">
            <motion.div className="lx-hero__img" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
              <img src={heroImg} alt="فيلا حديثة بحديقة وحمام سباحة" />
            </motion.div>
            <div className="lx-hero__text">
              <span className="lx-hero__eyebrow">هنا تبدأ حكايتك الجديدة</span>
              <h1>
                ابحث عن مكان.
                <br />
                واجعله بيتك.
              </h1>
              <p>
                من شقتك الأولى إلى بيت العمر.
                <br />
                اكتشف المكان الأنسب لك في أنحاء مصر.
              </p>
              <span className="lx-hero__pill">بيوت مختارة، وفرص حقيقية.</span>
            </div>
          </div>

          <form className="lx-search" onSubmit={search}>
            <div className="lx-search__top">
              <div className="lx-search__tabs" role="tablist">
                {[["sale", "شراء"], ["rent", "إيجار"]].map(([k, v]) => (
                  <button type="button" key={k} role="tab" aria-selected={deal === k} className={deal === k ? "on" : ""} onClick={() => changeDeal(k)}>{v}</button>
                ))}
              </div>
              <span className="lx-search__hint">بيت يناسب كل خطوة جديدة</span>
            </div>
            <div className="lx-search__row">
              <label className="lx-field">
                <small>الموقع</small>
                <select name="city" defaultValue="">
                  <option value="">المدينة أو الحي أو الكمبوند</option>
                  {CITIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="lx-field">
                <small>نوع العقار</small>
                <select name="type" defaultValue="">
                  <option value="">جميع أنواع العقارات</option>
                  {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="lx-field">
                <small>نطاق السعر</small>
                <select value={price} onChange={(e) => setPrice(e.target.value)}>
                  {PRICES[deal].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <ChevronDown size={14} />
              </label>
              <button className="lx-search__go" type="submit"><Search size={16} /> ابحث عن عقار</button>
            </div>
          </form>
        </header>

        {/* ===== عقارات مختارة ===== */}
        <section className="lx-sec">
          <div className="lx-wrap">
            <motion.div className="lx-head" {...fade()}>
              <div>
                <h2>مساحات جميلة. وبدايات أجمل.</h2>
                <p>عقارات مختارة بعناية، جاهزة لخطواتك القادمة.</p>
              </div>
              <Link className="lx-btn-line" to="/properties">استكشف كل العقارات</Link>
            </motion.div>
            <div className="lx-grid">
              {picks.map((p, i) => (
                <motion.div key={p.id} {...fade(i * 0.08)}>
                  <PropertyCard variant="landing" property={p} tag={i === 0 ? "مميز" : undefined} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== الأحياء ===== */}
        {hoods.length > 0 && (
        <section className="lx-sec">
          <div className="lx-wrap">
            <motion.div className="lx-head" {...fade()}>
              <div>
                <h2>اكتشف الحي الذي يشبهك.</h2>
                <p>خطوة أقرب إلى الحياة التي تتمناها.</p>
              </div>
            </motion.div>
            <div className="lx-hoods">
              {hoods.map(({ city: name, count: n }, i) => (
                <motion.div key={name} {...fade(i * 0.08)}>
                  <Link className="lx-hood" to={`/properties?city=${encodeURIComponent(name)}`}>
                    <small>{String(i + 1).padStart(2, "0")}</small>
                    <strong>{name}</strong>
                    <div><span>{n} عقارًا</span><ArrowLeft size={18} /></div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* ===== أضف عقارك ===== */}
        <section className="lx-sec lx-sec--last">
          <div className="lx-wrap">
            <motion.div className="lx-cta" {...fade()}>
              <div>
                <h2>عقارك. وبداية جديدة لغيرك.</h2>
                <p>تواصل مع المهتمين، واعرض عقارك على ديار.</p>
              </div>
              <Link className="lx-cta__btn" to={user ? "/add-property" : "/register?role=owner"}>اعرض عقارك</Link>
            </motion.div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
