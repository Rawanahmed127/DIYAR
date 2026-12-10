// صفحة 17: معايناتي + صفحة 35: تأكيد إلغاء المعاينة
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ConfirmModal, EmptyState, PageHeader } from '../components/ui.jsx';
import { useStore } from '../store.jsx';

const formatDate = (d) => new Date(`${d}T00:00`).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });

export default function MyViewings() {
  const { appointments, remove } = useStore();
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  return (
    <>
      <PageHeader title="معايناتي" subtitle="المواعيد القادمة وحالتها.">
        <Link className="m4-btn m4-primary" to="/appointments/book">حجز معاينة</Link>
      </PageHeader>
      {appointments.length === 0 ? (
        <EmptyState title="مفيش معاينات" text="لما تحجز معاينة هتظهر هنا." to="/appointments/book" action="احجز معاينة" />
      ) : (
        <ul className="m4-list">
          {appointments.map((a) => (
            <li className="m4-card m4-row" key={a.id}>
              <div>
                <h2>{a.title}</h2>
                <p>{a.location}</p>
                <p><strong>{formatDate(a.date)} · {a.time}</strong></p>
              </div>
              <div className="m4-actions">
                <span className="m4-badge">{a.status}</span>
                <button className="m4-btn" onClick={() => setSelected(a)}>إلغاء المعاينة</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {selected && (
        <ConfirmModal
          title="تأكيد إلغاء المعاينة"
          text={`هل تريد إلغاء معاينة ${selected.title}؟`}
          confirmLabel="نعم، إلغاء المعاينة"
          onClose={() => setSelected(null)}
          onConfirm={() => { remove('appointments', selected.id); navigate('/appointments/cancelled'); }}
        />
      )}
    </>
  );
}
