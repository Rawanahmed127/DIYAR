// Page 17 — معايناتي
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/activity/Icon';
import PropertyImage from '../../components/activity/PropertyImage';
import CancelViewingModal from './CancelViewingModal';
import { useActivity } from '../../context/ActivityContext';
import { formatDate, statusLabels } from '../../utils/format';

const todayIso = () => new Date().toISOString().slice(0, 10);

const tabsDef = [
  { key: 'upcoming', label: 'القادمة' },
  { key: 'past', label: 'السابقة' },
  { key: 'cancelled', label: 'الملغاة' },
];

export default function MyViewings() {
  const { viewings, cancelViewing, loading } = useActivity();
  const navigate = useNavigate();
  const [tab, setTab] = useState('upcoming');
  const [toCancel, setToCancel] = useState(null);
  const [cancelError, setCancelError] = useState('');

  const groups = useMemo(() => {
    const t = todayIso();
    return {
      upcoming: viewings.filter((v) => v.status !== 'cancelled' && v.date >= t && v.status !== 'done'),
      past: viewings.filter((v) => v.status !== 'cancelled' && (v.date < t || v.status === 'done')),
      cancelled: viewings.filter((v) => v.status === 'cancelled'),
    };
  }, [viewings]);

  const list = groups[tab];

  const confirmCancel = async (reason) => {
    const v = toCancel;
    setCancelError('');
    try {
      await cancelViewing(v.id, reason);
      setToCancel(null);
      navigate('/viewing-cancelled', { state: { viewing: { ...v, cancelReason: reason } } });
    } catch (e) {
      setCancelError(e.message);
    }
  };

  return (
    <div className="container">
      <div className="page-head page-head-row">
        <div>
          <h1>معايناتي</h1>
          <p>تابع كل مواعيد المعاينة اللي حجزتها.</p>
        </div>
        <Link to="/properties" className="btn btn-primary"><Icon name="plus" size={16} /> حجز معاينة جديدة</Link>
      </div>

      <div className="tabs" role="tablist">
        {tabsDef.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}<span className="count">{groups[t.key].length}</span>
          </button>
        ))}
      </div>

      {loading && viewings.length === 0 ? (
        <p className="muted-line">جاري التحميل...</p>
      ) : list.length === 0 ? (
        <div className="empty-inline">
          <Icon name="calendar" size={40} />
          <h3>مفيش معاينات هنا</h3>
          <p>لما تحجز معاينة هتلاقيها في الصفحة دي.</p>
          <Link to="/properties" className="btn btn-primary">استكشف العقارات</Link>
        </div>
      ) : (
        <div className="viewings-list">
          {list.map((v) => {
            const p = { id: v.propertyId, title: v.title, location: v.location, image: v.image };
            const st = statusLabels[v.status];
            const canCancel = tab === 'upcoming';
            return (
              <article key={v.id} className="card viewing-card">
                <PropertyImage src={p.image} alt={p.title} className="viewing-img" />
                <div className="viewing-body">
                  <div className="viewing-top">
                    <h3>{p.title}</h3>
                    <span className={`badge ${st.className}`}>{st.label}</span>
                  </div>
                  <p className="muted-line"><Icon name="pin" size={15} /> {p.location}</p>
                  <div className="viewing-meta">
                    <span><Icon name="calendar" size={16} /> {formatDate(v.date)}</span>
                    <span><Icon name="clock" size={16} /> {v.time}</span>
                    <span><Icon name={v.type === 'video' ? 'video' : 'user'} size={16} /> {v.type === 'video' ? 'مكالمة فيديو' : 'حضوري'}</span>
                  </div>
                  {v.cancelReason && <p className="cancel-reason">سبب الإلغاء: {v.cancelReason}</p>}
                  <div className="viewing-actions">
                    <Link to={`/property/${p.id}`} className="btn btn-outline btn-sm">تفاصيل العقار</Link>
                    {canCancel && (
                      <button className="btn btn-ghost btn-sm danger-text" onClick={() => setToCancel(v)}>
                        <Icon name="x" size={16} /> إلغاء المعاينة
                      </button>
                    )}
                    {tab !== 'upcoming' && (
                      <Link to={`/book-viewing/${p.id}`} className="btn btn-ghost btn-sm">احجز تاني</Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <CancelViewingModal
        open={!!toCancel}
        viewing={toCancel}
        property={toCancel ? { title: toCancel.title } : null}
        error={cancelError}
        onClose={() => { setToCancel(null); setCancelError(''); }}
        onConfirm={confirmCancel}
      />
    </div>
  );
}
