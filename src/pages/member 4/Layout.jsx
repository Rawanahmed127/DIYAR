import { Outlet } from 'react-router-dom';
import Navbar from '../../components/public/Navbar';
import Footer from '../../components/public/Footer';
import './appointments.css';

export default function Member4Layout() {
  return (
    <div className="site" dir="rtl">
      <Navbar authenticated />
      <main className="m4"><Outlet /></main>
      <Footer />
    </div>
  );
}
