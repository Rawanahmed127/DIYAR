import { Link } from "react-router-dom";
import logo from "../../assets/diyar-logo-light.png";
import darkLogo from "../../assets/diyar-logo-transparent.png";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer({ variant }) {
  if (variant === "light") {
    return (
      <footer className="lf">
        <div className="lf__inner">
          <div className="lf__top">
            <div className="lf__brand">
              <Link to="/"><img src={darkLogo} alt="ديار" /></Link>
              <p>أماكن أجمل. وحياة أفضل.</p>
            </div>
            <nav className="lf__nav" aria-label="روابط الفوتر">
              <Link to="/about">من نحن</Link>
              <Link to="/contact">تواصل معنا</Link>
              <Link to="/privacy">الخصوصية</Link>
              <Link to="/terms">الشروط</Link>
            </nav>
          </div>
          <div className="lf__bottom">
            <span>© {new Date().getFullYear()} ديار. جميع الحقوق محفوظة.</span>
            <span>لخطواتك القادمة · مصر</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <Link to="/" className="footer__logo-link">
            <img src={logo} alt="ديار" style={{ height: 56, width: "auto", display: "block" }} />
          </Link>

          <p>
            اكتشف منزلك المثالي مع Diyar. نوفر لك تجربة سهلة للبحث عن العقارات
            المناسبة للبيع والإيجار.
          </p>
        </div>

        <div className="footer__col">
          <h3>روابط سريعة</h3>
          <Link to="/">الرئيسية</Link>
          <Link to="/properties">العقارات</Link>
          <Link to="/about">عن ديار</Link>
          <Link to="/contact">تواصل معنا</Link>
          <Link to="/privacy">الخصوصية</Link>
          <Link to="/terms">الشروط</Link>
        </div>

        <div className="footer__col">
          <h3>الحساب</h3>
          <Link to="/login">تسجيل الدخول</Link>
          <Link to="/register">إنشاء حساب</Link>
        </div>

        <div className="footer__col">
          <h3>تواصل معنا</h3>

          <span>
            <Mail size={14} /> info@diyar.com
          </span>
          <span>
            <Phone size={14} /> <bdi dir="ltr">+20 100 000 0000</bdi>
          </span>
          <span>
            <MapPin size={14} /> القاهرة، مصر
          </span>
        </div>
      </div>

      <div className="footer__bottom">
        © {new Date().getFullYear()} DIYAR. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
