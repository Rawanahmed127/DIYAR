import Navbar from "../public/Navbar";
import Footer from "../public/Footer";
import AuthImagePanel from "./AuthImagePanel";

export default function AuthLayout({ children }) {
  return (
    <div className="site" dir="rtl">
      <Navbar />
      <main className="auth-page">
        <section className="auth-shell">
          {/* RTL: أول عنصر (الصورة) على اليمين، والفورم على الشمال */}
          <AuthImagePanel />
          <div className="auth-shell__form">{children}</div>
        </section>
      </main>
      <Footer />
    </div>
  );
}