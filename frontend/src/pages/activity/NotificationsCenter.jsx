// Page 19 — مركز التنبيهات
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/activity/Icon';
import Modal from '../../components/activity/Modal';
import { EmptyNotifications } from './NoNotifications';
import { useActivity } from '../../context/ActivityContext';
import { useAuth } from '../../context/AuthContext';

const typeIcon = { viewing: 'calendar', message: 'message', search: 'search', system: 'alert' };

const filtersFor = (role) => [
  { key: 'all', label: 'الكل' },
  { key: 'unread', label: 'غير مقروءة' },
  ...(role === 'owner' ? [{ key: 'message', label: 'الاستفسارات' }] : [{ key: 'viewing', label: 'المعاينات' }]),
];

export default function NotificationsCenter() {
  const { notifications, unreadCount, markRead, markAllRead, removeNotification, clearNotifications } = useActivity();
  const navigate = useNavigate();
  const { user } = useAuth();
  const filters = filtersFor(user?.role);
  const [filter, setFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const list = useMemo(() => {
    if (filter === 'all') return notifications;
    if (filter === 'unread') return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.type === filter);
  }, [notifications, filter]);

  if (notifications.length === 0) {
    return (
      <div className="container">
        <div className="page-head"><h1>مركز التنبيهات</h1></div>
        <EmptyNotifications />
      </div>
    );
  }

  const open = (n) => {
    markRead(n.id);
    if (n.link) navigate(n.link);
  };

  return (
    <div className="container notif-page">
      <div className="page-head page-head-row">
        <div>
          <h1>مركز التنبيهات</h1>
          <p>{unreadCount > 0 ? `عندك ${unreadCount} تنبيهات غير مقروءة` : 'كل التنبيهات مقروءة'}</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-outline btn-sm" onClick={markAllRead} disabled={unreadCount === 0}>
            <Icon name="check" size={16} /> تحديد الكل كمقروء
          </button>
          <button className="btn btn-ghost btn-sm danger-text" onClick={() => setConfirmClear(true)}>
            <Icon name="trash" size={16} /> مسح الكل
          </button>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {filters.map((f) => (
          <button key={f.key} role="tab" aria-selected={filter === f.key}
            className={`tab ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="empty-inline">
          <Icon name="bell" size={36} />
          <h3>مفيش تنبيهات في القسم ده</h3>
        </div>
      ) : (
        <ul className="notif-list">
          {list.map((n) => (
            <li key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
              <button className="notif-main" onClick={() => open(n)}>
                <span className={`notif-icon notif-${n.type}`}><Icon name={typeIcon[n.type] || 'bell'} size={20} /></span>
                <span className="notif-text">
                  <strong>{n.title}</strong>
                  <span>{n.body}</span>
                  <small>{n.time}</small>
                </span>
                {!n.read && <span className="unread-dot" aria-label="غير مقروء" />}
              </button>
              <button className="notif-delete" onClick={() => removeNotification(n.id)} aria-label="حذف التنبيه">
                <Icon name="x" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        icon="trash"
        tone="danger"
        title="مسح كل التنبيهات؟"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setConfirmClear(false)}>تراجع</button>
            <button className="btn btn-danger" onClick={() => { clearNotifications(); setConfirmClear(false); }}>مسح الكل</button>
          </>
        }
      >
        <p>كل التنبيهات هتتمسح ومش هينفع ترجعها.</p>
      </Modal>
    </div>
  );
}
