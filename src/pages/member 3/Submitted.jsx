// صفحة 44
import Navbar from '../../components/public/Navbar';
import Footer from '../../components/public/Footer';
import { Link, useLocation } from 'react-router-dom';
import { money, useListings } from '../../data/listings';
import '../../styles/dashboard.css';

export default function Submitted() {
  const { state } = useLocation();
  const p = useListings().find((x) => x.id === state?.id);
  return (
    <div className="site" dir="rtl">
      <Navbar />
      <main className="d3 success">
        <h1>استلمنا إعلانك</h1>
        <p className="muted">سيظهر على الموقع بعد موافقة الإدارة.</p>
        {p && <div className="note"><b>{p.title}</b><br />{money(p.price)}، {p.city}</div>}
        <Link className="btn" to="/owner">العودة إلى عقاراتي</Link>
        <Link className="btn ghost" to="/owner/properties/new">إضافة عقار آخر</Link>
      </main>
      <Footer />
    </div>
  );
}
