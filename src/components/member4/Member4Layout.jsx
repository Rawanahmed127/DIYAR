import { NavLink, Outlet } from 'react-router-dom';
import Navbar from '../public/Navbar';
import Footer from '../public/Footer';
import Icon from './Icon';
import { Member4Provider, useMember4 } from '../../context/Member4Context';
import '../../styles/member4.css';

// تنقل داخلي بين صفحات Member 4 (من غير ما نعدل الـ Navbar المشترك)
function SubNav() {
  const { unreadCount } = useMember4();
  const links = [
    { to: '/my-viewings', label: 'معايناتي', icon: 'calendar' },
    { to: '/saved-searches', label: 'عمليات البحث المحفوظة', icon: 'bookmark' },
    { to: '/notifications', label: 'التنبيهات', icon: 'bell', count: unreadCount },
    { to: '/inbox', label: 'الوارد', icon: 'mail' },
  ];
  return (
    <nav className="m4-subnav container" aria-label="حسابي">
      {links.map((l) => (
        <NavLink key={l.to} to={l.to} end className={({ isActive }) => `m4-subnav-link ${isActive ? 'active' : ''}`}>
          <Icon name={l.icon} size={17} />
          <span>{l.label}</span>
          {l.count > 0 && <span className="m4-subnav-count">{l.count}</span>}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Member4Layout() {
  return (
    <Member4Provider>
      <Navbar />
      <main className="m4" dir="rtl">
        <SubNav />
        <Outlet />
      </main>
      <Footer />
    </Member4Provider>
  );
}
