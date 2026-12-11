import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, SearchX } from "lucide-react";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import PropertyCard from "../../components/public/PropertyCard";
import { CITIES, DEALS, usePublished, TYPES } from "../../data/properties";
import "../../styles/property.css";
import "../../styles/properties.css";

const SORTS = { new: "الأحدث", low: "الأقل سعراً", high: "الأعلى سعراً" };

export default function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const all = usePublished();
  const [open, setOpen] = useState(false);
  const get = (k) => params.get(k) || "";

  const set = (k, v) => {
    const next = new URLSearchParams(params);
    v ? next.set(k, v) : next.delete(k);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const min = Number(params.get("min")) || 0;
    const max = Number(params.get("max")) || Infinity;
    const out = all.filter((p) =>
      (!params.get("deal") || p.deal === params.get("deal")) &&
      (!params.get("type") || p.type === params.get("type")) &&
      (!params.get("city") || p.city === params.get("city")) &&
      (!params.get("beds") || p.beds >= Number(params.get("beds"))) &&
      p.price >= min && p.price <= max
    );
    const sort = params.get("sort");
    if (sort === "low") out.sort((a, b) => a.price - b.price);
    if (sort === "high") out.sort((a, b) => b.price - a.price);
    return out;
  }, [params, all]);

  const active = ["deal", "type", "city", "min", "max", "beds"].filter((k) => params.get(k)).length;

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <main className="pg">
        <div className="pg__wrap">
          <div className="pg__head">
            <div>
              <h1>{get("deal") ? `عقارات ${DEALS[get("deal")]}` : "كل العقارات"}{get("city") && ` في ${get("city")}`}</h1>
              <p>{list.length.toLocaleString("ar-EG")} نتيجة</p>
            </div>
            <div className="pg__tools">
              <label className="pg__sort">
                ترتيب:
                <select value={get("sort") || "new"} onChange={(e) => set("sort", e.target.value === "new" ? "" : e.target.value)}>
                  {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <button type="button" className="pg__toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
                <SlidersHorizontal size={17} /> الفلاتر{active > 0 && ` (${active})`}
              </button>
            </div>
          </div>

          <div className="pg__layout">
            <aside className={`pg__filters ${open ? "open" : ""}`} aria-label="الفلاتر">
              <div className="pg__group">
                <h3>نوع الصفقة</h3>
                <div className="pg__chips">
                  {[["", "الكل"], ...Object.entries(DEALS)].map(([k, v]) => (
                    <button type="button" key={k} className={get("deal") === k ? "on" : ""} onClick={() => set("deal", k)}>{v}</button>
                  ))}
                </div>
              </div>
              <div className="pg__group">
                <h3>نوع العقار</h3>
                <select value={get("type")} onChange={(e) => set("type", e.target.value)}>
                  <option value="">كل الأنواع</option>
                  {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="pg__group">
                <h3>المنطقة</h3>
                <select value={get("city")} onChange={(e) => set("city", e.target.value)}>
                  <option value="">كل المناطق</option>
                  {CITIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="pg__group">
                <h3>السعر (ج.م)</h3>
                <div className="pg__range">
                  <input type="number" min="0" inputMode="numeric" placeholder="من" aria-label="أقل سعر" value={get("min")} onChange={(e) => set("min", e.target.value)} />
                  <input type="number" min="0" inputMode="numeric" placeholder="إلى" aria-label="أعلى سعر" value={get("max")} onChange={(e) => set("max", e.target.value)} />
                </div>
              </div>
              <div className="pg__group">
                <h3>عدد الغرف</h3>
                <div className="pg__chips">
                  {["", "1", "2", "3", "4"].map((b) => (
                    <button type="button" key={b} className={get("beds") === b ? "on" : ""} onClick={() => set("beds", b)}>{b ? `${b}+` : "الكل"}</button>
                  ))}
                </div>
              </div>
              {active > 0 && <button type="button" className="pg__clear" onClick={() => setParams({}, { replace: true })}>مسح كل الفلاتر</button>}
            </aside>

            <section>
              {list.length ? (
                <div className="pg__grid">{list.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
              ) : (
                <div className="pg__empty">
                  <SearchX size={40} />
                  <h2>لا توجد نتائج مطابقة</h2>
                  <p>جرّب توسيع نطاق السعر أو تغيير المنطقة.</p>
                  <button type="button" className="pg__clear" onClick={() => setParams({}, { replace: true })}>مسح الفلاتر</button>
                  <Link to="/saved-searches">البحث المحفوظ</Link>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
