import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import PropertyCard from "../../components/public/PropertyCard";
import { usePublished, useFavorites } from "../../data/properties";
import "../../styles/property.css";
import "../../styles/properties.css";

export default function FavoritesPage() {
  const favs = useFavorites();
  const all = usePublished();
  const list = all.filter((p) => favs.includes(p.id));

  return (
    <div className="site" dir="rtl">
      <Navbar />
      <main className="pg">
        <div className="pg__wrap">
          <div className="pg__head">
            <div><h1>المفضلة</h1><p>{list.length.toLocaleString("ar-EG")} عقار محفوظ</p></div>
          </div>
          {list.length ? (
            <div className="pg__grid">{list.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
          ) : (
            <div className="pg__empty">
              <Heart size={40} />
              <h2>لم تحفظ أي عقار بعد</h2>
              <p>اضغط على القلب في أي عقار لتجده هنا لاحقًا.</p>
              <Link className="pg__clear" to="/properties">تصفح العقارات</Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
