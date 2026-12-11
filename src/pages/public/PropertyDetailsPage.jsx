import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart, BedDouble, Bath, Ruler, MapPin, CalendarCheck, Send, Building } from "lucide-react";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import PropertyCard from "../../components/public/PropertyCard";
import { useAuth } from "../../context/AuthContext";
import { DEALS, usePublished, TYPES, formatPrice, getProperty, toggleFavorite, useFavorites } from "../../data/properties";
import "../../styles/property.css";
import "../../styles/details.css";

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const favs = useFavorites();
  const all = usePublished();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [shot, setShot] = useState(0);
  const x = getProperty(id);
  const { user } = useAuth();
  // الحجز والاستفسار والمفضلة والإبلاغ للمشتري والزائر بس
  const viewer = !user || user.role === "buyer";

  if (!x) {
    return (
      <div className="site" dir="rtl">
        <Navbar />
        <main className="pd pd--empty">
          <h1>هذا العقار غير متاح</h1>
          <p>ربما تم حذفه أو إيقاف الإعلان.</p>
          <Link className="pd__btn" to="/properties">تصفح العقارات</Link>
        </main>
        <Footer />
      </div>
    );
  }

  // الصور: الأساسية + صورتين من عقارات أخرى لحد ما تتضاف صور حقيقية
  const shots = [x.image, ...all.map((p) => p.image).filter((s) => s !== x.image)].filter((s, i, a) => a.indexOf(s) === i).slice(0, 3);
  const faved = favs.includes(x.id);
  const similar = all.filter((p) => p.id !== x.id && (p.city === x.city || p.deal === x.deal)).slice(0, 3);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const send = (e) => { e.preventDefault(); navigate("/inquiry-sent"); };

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <main className="pd">
        <div className="pd__wrap">
          <nav className="pd__crumbs" aria-label="مسار الصفحة">
            <Link to="/">الرئيسية</Link> / <Link to={`/properties?deal=${x.deal}`}>{DEALS[x.deal]}</Link> / <span>{x.title}</span>
          </nav>

          <div className="pd__grid">
            <div>
              <div className="pd__gallery">
                <img className="pd__main" src={shots[shot]} alt={x.title} />
                <div className="pd__thumbs">
                  {shots.map((s, i) => (
                    <button type="button" key={s} className={i === shot ? "on" : ""} onClick={() => setShot(i)} aria-label={`الصورة ${i + 1}`}><img src={s} alt="" /></button>
                  ))}
                </div>
              </div>

              <div className="pd__title">
                <div>
                  <span className="pd__tag">{DEALS[x.deal]}</span>
                  <h1>{x.title}</h1>
                  <p><MapPin size={16} /> {x.district}، {x.city}</p>
                </div>
                {viewer && (
                  <button type="button" className={`pd__fav ${faved ? "on" : ""}`} onClick={() => toggleFavorite(x.id)} aria-pressed={faved}>
                  <Heart size={18} fill={faved ? "currentColor" : "none"} /> {faved ? "في المفضلة" : "أضف للمفضلة"}
                </button>
                )}
              </div>

              <div className="pd__specs">
                <div><BedDouble size={20} /><b>{x.beds}</b><span>غرف نوم</span></div>
                <div><Bath size={20} /><b>{x.baths}</b><span>حمامات</span></div>
                <div><Ruler size={20} /><b>{x.area} م²</b><span>المساحة</span></div>
                <div><Building size={20} /><b>{TYPES[x.type]}</b><span>نوع العقار</span></div>
              </div>

              <section className="pd__box">
                <h2>وصف العقار</h2>
                <p>{TYPES[x.type]} {DEALS[x.deal]} في {x.district}، {x.city}، بمساحة {x.area} م² وتتكون من {x.beds} غرف نوم و{x.baths} حمامات. الموقع قريب من الخدمات والمدارس، والعقار جاهز للمعاينة.</p>
              </section>
            </div>

            <aside className="pd__side">
              <div className="pd__card">
                <strong className="pd__price">{formatPrice(x)}</strong>
                {viewer ? (
                  <>
                    <Link className="pd__btn" to={`/book-viewing/${x.id}`}><CalendarCheck size={18} /> احجز معاينة</Link>
                    <form onSubmit={send}>
                      <h2>أرسل استفسارًا للمالك</h2>
                      <input name="name" placeholder="الاسم" value={form.name} onChange={change} required />
                      <input name="phone" type="tel" placeholder="رقم الهاتف" value={form.phone} onChange={change} required />
                      <textarea name="message" placeholder="اكتب رسالتك" rows="3" value={form.message} onChange={change} required />
                      <button className="pd__btn pd__btn--ghost" type="submit"><Send size={16} /> إرسال الاستفسار</button>
                    </form>
                    <Link className="pd__report" to={`/report?property=${x.id}`}>الإبلاغ عن هذا الإعلان</Link>
                  </>
                ) : (
                  <>
                    <p className="pd__note">{user.role === "owner" ? "أنت مسجّل كبائع، الحجز والاستفسار للمشترين. تقدر تتابع إعلاناتك من لوحتك." : "عرض للقراءة فقط من حساب الإدارة."}</p>
                    <Link className="pd__btn pd__btn--ghost" to={user.role === "owner" ? "/owner" : "/admin/reviews"}>{user.role === "owner" ? "عقاراتي" : "قائمة المراجعة"}</Link>
                  </>
                )}
              </div>
            </aside>
          </div>

          {similar.length > 0 && (
            <section className="pd__similar">
              <h2>عقارات مشابهة</h2>
              <div className="pd__cards">{similar.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
