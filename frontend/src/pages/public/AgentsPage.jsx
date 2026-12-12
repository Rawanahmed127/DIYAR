import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import { useApi } from "../../services/useApi";
import { CITIES } from "../../data/properties";
import "../../styles/static.css";

export default function AgentsPage() {
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");
  const { data, loading } = useApi("/agents");
  const list = (data || []).filter((a) => (!city || a.city === city) && a.name.includes(q.trim()));

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <main className="st">
        <div className="st__wrap">
          <h1>ابحث عن وكيل</h1>
          <p className="st__lead">وكلاء يعرفون منطقتهم، ويردون على استفساراتك من داخل ديار.</p>
          <div className="st__bar">
            <input type="search" placeholder="ابحث باسم الوكيل" aria-label="اسم الوكيل" value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="المنطقة">
              <option value="">كل المناطق</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          {list.length ? (
            <div className="st__grid">
              {list.map((a) => (
                <article className="st__agent" key={a.id}>
                  <i>{a.name[0]}</i>
                  <h2>{a.name}</h2>
                  <p>{a.focus} في {a.city}</p>
                  <dl><div><dt>الخبرة</dt><dd>{a.years > 0 ? `${a.years} سنوات` : "عضو جديد"}</dd></div><div><dt>العقارات</dt><dd>{a.listings}</dd></div></dl>
                  <div className="st__actions">
                    <Link className="st__btn" to={`/properties?city=${encodeURIComponent(a.city)}`}>عقارات المنطقة</Link>
                    <Link className="st__btn st__btn--ghost" to="/contact">تواصل</Link>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="st__empty">{loading ? "جاري التحميل…" : "لا يوجد وكلاء مطابقون لبحثك."}</p>}
        </div>
      </main>
      <Footer />
    </div>
  );
}
