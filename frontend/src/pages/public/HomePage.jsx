import { Link, useNavigate } from "react-router-dom";
import { Search, CalendarCheck, MessageSquare, Bookmark, Bell, Heart, Building2, PlusCircle, UserRound } from "lucide-react";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import PropertyCard from "../../components/public/PropertyCard";
import { useAuth } from "../../context/AuthContext";
import { usePublished, useFavorites } from "../../data/properties";
import { STATUS, money } from "../../services/listings";
import { assetUrl } from "../../services/api";
import { useApi } from "../../services/useApi";
import "../../styles/landing.css";
import "../../styles/property.css";
import "../../styles/home.css";

const OWNER_SHORTCUTS = [
  [Building2, "عقاراتي", "إدارة إعلاناتك وحالتها", "/owner"],
  [PlusCircle, "إضافة عقار", "انشر إعلانًا جديدًا", "/owner/properties/new"],
  [MessageSquare, "الاستفسارات", "رسائل المهتمين بعقاراتك", "/inbox"],
  [UserRound, "حسابي", "بياناتك وكلمة المرور", "/account"],
];

const SHORTCUTS = [
  [CalendarCheck, "معايناتي", "المواعيد القادمة والسابقة", "/my-viewings"],
  [Heart, "المفضلة", "العقارات اللي حفظتها", "/favorites"],
  [Bookmark, "البحث المحفوظ", "تنبيهات العقارات الجديدة", "/saved-searches"],
  [Bell, "التنبيهات", "آخر التحديثات", "/notifications"],
];

export default function HomePage() {
  const { user } = useAuth();
  const all = usePublished();
  const navigate = useNavigate();
  const favs = useFavorites();
  const saved = all.filter((p) => favs.includes(p.id)).slice(0, 4);
  const latest = [...all].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 4);
  // المميزة الأول، وبعدها باقي العقارات المنشورة (مفيش شاشة فاضية لو الأدمن ما ميّزش حاجة)
  const picks = [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)].slice(0, 4);
  const owner = user.role === "owner";
  const mine = useApi("/owner/properties", undefined, { skip: !owner }).data?.items || [];
  const count = (s) => mine.filter((x) => x.status === s).length;
  const views = mine.reduce((t, x) => t + (x.views || 0), 0);
  const inquiries = mine.reduce((t, x) => t + (x.inquiries || 0), 0);

  const search = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q").trim();
    navigate(q ? `/properties?city=${encodeURIComponent(q)}` : "/properties");
  };

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <div className="lp hm">
        <header className="hm__top">
          <div className="lp__wrap">
            <h1>{owner ? `أهلاً ${user.name.split(" ")[0]}، إعلاناتك في مكان واحد` : `أهلاً ${user.name.split(" ")[0]}، ابحث عن عقارك القادم`}</h1>
            {owner ? (
              <div className="hm__stats">
                {[["إعلانات نشطة", count("active")], ["قيد المراجعة", count("pending")], ["المشاهدات", views.toLocaleString("ar-EG")], ["الاستفسارات", inquiries]].map(([l, v]) => (
                  <div key={l}><strong>{v}</strong><span>{l}</span></div>
                ))}
              </div>
            ) : (
            <form className="hm__search" onSubmit={search}>
              <Search size={18} />
              <input name="q" placeholder="اكتب اسم المنطقة، مثل التجمع الخامس" aria-label="ابحث بالمنطقة" />
              <button type="submit">بحث</button>
            </form>
            )}
            <div className="hm__shortcuts">
              {(owner ? OWNER_SHORTCUTS : SHORTCUTS).map(([Icon, t, d, to]) => (
                <Link to={to} key={to}><Icon size={20} /><div><b>{t}</b><small>{d}</small></div></Link>
              ))}
            </div>
          </div>
        </header>

        {owner && (
          <section>
            <div className="lp__wrap">
              <div className="lp__head"><div><h2>آخر إعلاناتي</h2></div><Link className="more" to="/owner">إدارة كل الإعلانات</Link></div>
              <div className="hm__mine">
                {mine.slice(0, 3).map((x) => (
                  <Link to={`/owner/properties/${x.id}/edit`} key={x.id}>
                    <img src={assetUrl(x.images[0])} alt="" />
                    <div><b>{x.title}</b><small>{x.city}، {money(x.price)}</small></div>
                    <span className={`hm__st ${x.status}`}>{STATUS[x.status]}</span>
                  </Link>
                ))}
                {!mine.length && <p className="lead">لم تضف أي إعلان بعد.</p>}
              </div>
            </div>
          </section>
        )}

        {!owner && saved.length > 0 && (
          <section>
            <div className="lp__wrap">
              <div className="lp__head"><div><h2><Heart size={22} style={{ verticalAlign: -3 }} /> مفضلتك</h2></div><Link className="more" to="/favorites">عرض الكل</Link></div>
              <div className="lp-grid">{saved.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
            </div>
          </section>
        )}

        <section style={{ paddingTop: owner || saved.length ? 0 : undefined }}>
          <div className="lp__wrap">
            <div className="lp__head"><div><h2>{owner ? "تصفح السوق" : "عقارات مختارة"}</h2><p className="lead">{owner ? "شوف إعلانات المنافسين وأسعارهم." : "اختيارات حديثة من الملاك."}</p></div><Link className="more" to="/properties">كل العقارات</Link></div>
            <div className="lp-grid">{picks.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="lp__wrap">
            <div className="lp__head"><div><h2>وصل حديثاً</h2></div><Link className="more" to="/properties">عرض المزيد</Link></div>
            <div className="lp-grid">{latest.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
