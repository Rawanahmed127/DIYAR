import { Link } from "react-router-dom";
import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import heroImg from "../../assets/Modern-villa.png";
import "../../styles/static.css";

const VALUES = [
  ["إعلانات تتراجع قبل النشر", "كل إعلان جديد أو معدّل يمر على الإدارة. لا ينشر شيء إلا بعد موافقتها."],
  ["وضوح في الأسعار والبيانات", "نطلب المساحة والموقع والسعر وصورًا حقيقية، ونرفض الإعلان الناقص مع توضيح السبب."],
  ["تواصل مباشر", "يتواصل المشتري مع المالك أو الوكيل من داخل المنصة، ويتابع ردوده ومواعيد معايناته في مكان واحد."],
];

export default function AboutPage() {
  return (
    <div className="site" dir="rtl">
      <Navbar />
      <main className="st">
        <div className="st__wrap">
          <section className="st__split">
            <div>
              <h1>عن ديار</h1>
              <p className="st__lead">ديار منصة عقارية مصرية للبيع والإيجار، هدفها أن يكون البحث عن بيت أبسط وأوضح للمشتري، وأن يكون نشر الإعلان سهلًا وآمنًا للمالك.</p>
              <p>بدأنا من مشكلة معروفة: إعلانات مكررة، وأسعار غير واضحة، وصور لا تشبه العقار. فبنينا منصة تراجع الإعلانات قبل أن يراها الناس، وتجمع البحث والمعاينة والرسائل في حساب واحد.</p>
            </div>
            <img src={heroImg} alt="فيلا حديثة" />
          </section>

          <section>
            <h2>كيف نعمل</h2>
            <div className="st__values">
              {VALUES.map(([t, d], i) => <div key={t}><b>{String(i + 1).padStart(2, "0")}</b><h3>{t}</h3><p>{d}</p></div>)}
            </div>
          </section>

          <section className="st__cta">
            <h2>عندك سؤال أو اقتراح؟</h2>
            <p>فريقنا يرد على رسائلكم.</p>
            <Link className="st__btn" to="/contact">تواصل معنا</Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
