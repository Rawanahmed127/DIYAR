import { Outlet } from "react-router-dom";
import Navbar from "../public/Navbar";
import Footer from "../public/Footer";

export default function AccountLayout() {
  return (
    <div className="site" dir="rtl">
      <Navbar authenticated />
      <main className="account-page">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}