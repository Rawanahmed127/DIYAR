import { NavLink, Outlet } from 'react-router-dom';
import Navbar from '../public/Navbar';
import Footer from '../public/Footer';
import Icon from './Icon';
import { ActivityProvider, useActivity } from '../../context/ActivityContext';
import { useAuth } from '../../context/AuthContext';
import '../../styles/activity.css';

// تنقل داخلي بين صفحات Member 4 (من غير ما نعدل الـ Navbar المشترك)
function SubNav() {
  const { unreadCount } = useActivity();
  const { user } = useAuth();
  // المشتري: معايناته وبحثه المحفوظ. البائع: الوارد (استفسارات عقاراته). التنبيهات للاتنين
  const links = [
    { to: '/my-viewings', label: 'معايناتي', icon: 'calendar', roles: ['buyer'] },
    { to: '/saved-searches', label: 'عمليات البحث المحفوظة', icon: 'bookmark', roles: ['buyer'] },
    { to: '/inbox', label: 'الوارد', icon: 'mail', roles: ['owner'] },
    { to: '/notifications', label: 'التنبيهات', icon: 'bell', count: unreadCount },
  ].filter((l) => !l.roles || l.roles.includes(user?.role));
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

export default function ActivityLayout() {
  return (
    <ActivityProvider>
      <div className="site" dir="rtl">
        <Navbar />
        <main className="m4" dir="rtl">
          <SubNav />
          <Outlet />
        </main>
        <Footer />
      </div>
    </ActivityProvider>
  );
}
