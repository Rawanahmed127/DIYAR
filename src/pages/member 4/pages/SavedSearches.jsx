// صفحة 18: عمليات البحث المحفوظة
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader } from '../components/ui.jsx';
import { useStore } from '../store.jsx';

export default function SavedSearches() {
  const { searches, update, remove } = useStore();
  return (
    <>
      <PageHeader title="عمليات البحث المحفوظة" subtitle="فعّل التنبيهات علشان تعرف بالعقارات الجديدة." />
      {searches.length === 0 ? (
        <EmptyState title="مفيش عمليات بحث محفوظة" text="احفظ بحثك من صفحة العقارات." to="/properties" action="استكشف العقارات" />
      ) : (
        <ul className="m4-list">
          {searches.map((s) => (
            <li className="m4-card m4-row" key={s.id}>
              <div><h2>{s.name}</h2><p>{s.details}</p></div>
              <div className="m4-actions">
                <label className="m4-check">
                  <input type="checkbox" checked={s.alerts} onChange={() => update('searches', s.id, { alerts: !s.alerts })} />
                  تنبيهات
                </label>
                <Link className="m4-btn m4-primary" to="/properties">عرض النتائج</Link>
                <button className="m4-btn" onClick={() => remove('searches', s.id)}>حذف</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
