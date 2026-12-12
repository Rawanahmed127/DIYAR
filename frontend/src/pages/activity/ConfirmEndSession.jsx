// صفحة عرض لـ Page 36 (route: /confirm-end-session)
// بتعرض الأجهزة المتصلة وتفتح مودال التأكيد، وبعد التأكيد بتروح لصفحة 56 "تم إنهاء الجلسة" (Member 5)
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/activity/Icon';
import EndSessionModal from './EndSessionModal';

const initialSessions = [
  { id: 1, device: 'Chrome على Windows', location: 'القاهرة، مصر', lastActive: 'نشط الآن', current: true },
  { id: 2, device: 'تطبيق Diyar على iPhone', location: 'الجيزة، مصر', lastActive: 'منذ ساعتين', current: false },
  { id: 3, device: 'Safari على MacBook', location: 'الإسكندرية، مصر', lastActive: 'منذ 3 أيام', current: false },
];

export default function ConfirmEndSession() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState(initialSessions);
  const [target, setTarget] = useState(null);

  const confirm = () => {
    setSessions((s) => s.filter((x) => x.id !== target.id));
    setTarget(null);
    navigate('/session-ended', { state: { device: target.device } });
  };

  return (
    <div className="container">
      <div className="page-head">
        <h1>الأجهزة المتصلة</h1>
        <p>دي الأجهزة اللي مسجل دخول منها على حسابك.</p>
      </div>
      <ul className="sessions-list">
        {sessions.map((s) => (
          <li key={s.id} className="card session-row">
            <span className="notif-icon notif-system"><Icon name="monitor" size={20} /></span>
            <div className="session-text">
              <strong>{s.device} {s.current && <span className="badge badge-confirmed">الجهاز الحالي</span>}</strong>
              <span>{s.location} · {s.lastActive}</span>
            </div>
            {!s.current && (
              <button className="btn btn-outline btn-sm danger-outline" onClick={() => setTarget(s)}>إنهاء الجلسة</button>
            )}
          </li>
        ))}
      </ul>

      <EndSessionModal open={!!target} session={target} onClose={() => setTarget(null)} onConfirm={confirm} />
    </div>
  );
}
