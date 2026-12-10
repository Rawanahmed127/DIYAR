// صفحة 19: مركز التنبيهات + صفحة 27: لا توجد تنبيهات
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader } from '../components/ui.jsx';
import { useStore } from '../store.jsx';

export default function Notifications() {
  const { notifications, update, clear } = useStore();
  const unread = notifications.filter((n) => !n.read);

  if (notifications.length === 0) {
    return <EmptyState title="لا توجد تنبيهات" text="أي جديد عن معايناتك أو بحثك هيظهر هنا." to="/appointments" action="معايناتي" />;
  }
  return (
    <>
      <PageHeader title="مركز التنبيهات" subtitle={`${unread.length} غير مقروء`}>
        <div className="m4-actions">
          <button className="m4-btn" disabled={!unread.length} onClick={() => unread.forEach((n) => update('notifications', n.id, { read: true }))}>تعليم الكل كمقروء</button>
          <button className="m4-btn" onClick={() => clear('notifications')}>مسح الكل</button>
        </div>
      </PageHeader>
      <ul className="m4-list">
        {notifications.map((n) => (
          <li key={n.id}>
            <Link to={n.to} className={n.read ? 'm4-card m4-block' : 'm4-card m4-block m4-unread'} onClick={() => update('notifications', n.id, { read: true })}>
              <h2>{n.title}</h2><p>{n.body}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
