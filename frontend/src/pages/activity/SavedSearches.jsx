// Page 18 — عمليات البحث المحفوظة
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/activity/Icon';
import Modal from '../../components/activity/Modal';
import { searchToQuery } from '../../data/properties';
import { useActivity } from '../../context/ActivityContext';

const toQuery = searchToQuery;

export default function SavedSearches() {
  const { savedSearches, toggleSearchAlert, removeSearch } = useActivity();
  const navigate = useNavigate();
  const [toDelete, setToDelete] = useState(null);

  return (
    <div className="container">
      <div className="page-head page-head-row">
        <div>
          <h1>عمليات البحث المحفوظة</h1>
          <p>هنبلغك أول ما ينزل عقار جديد يطابق بحثك.</p>
        </div>
        <Link to="/properties" className="btn btn-primary"><Icon name="search" size={16} /> بحث جديد</Link>
      </div>

      {savedSearches.length === 0 ? (
        <div className="empty-inline">
          <Icon name="bookmark" size={40} />
          <h3>مفيش عمليات بحث محفوظة</h3>
          <p>احفظ أي بحث من صفحة استكشف العقارات علشان توصلك تنبيهات بالجديد.</p>
          <Link to="/properties" className="btn btn-primary">ابدأ البحث</Link>
        </div>
      ) : (
        <div className="searches-grid">
          {savedSearches.map((s) => (
            <article key={s.id} className="card search-card">
              <div className="search-card-head">
                <div>
                  <h3>{s.title}</h3>
                  <span className="muted-small">اتحفظ {s.createdAt}</span>
                </div>
                {s.newCount > 0 && <span className="badge badge-confirmed">{s.newCount} جديد</span>}
              </div>

              <div className="chips">
                {Object.values(s.filters).map((f) => <span key={f} className="chip">{f}</span>)}
              </div>

              <label className="switch-row">
                <span><Icon name="bell" size={16} /> تنبيهات العقارات الجديدة</span>
                <span className="switch">
                  <input type="checkbox" checked={s.alerts} onChange={() => toggleSearchAlert(s.id)} />
                  <span className="slider" />
                </span>
              </label>

              <div className="search-card-actions">
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/properties?${toQuery(s.filters)}`)}>
                  عرض النتائج
                </button>
                <button className="btn btn-ghost btn-sm danger-text" onClick={() => setToDelete(s)} aria-label={`حذف ${s.title}`}>
                  <Icon name="trash" size={16} /> حذف
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        icon="trash"
        tone="danger"
        title="حذف البحث المحفوظ؟"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setToDelete(null)}>تراجع</button>
            <button className="btn btn-danger" onClick={() => { removeSearch(toDelete.id); setToDelete(null); }}>حذف</button>
          </>
        }
      >
        <p>مش هيوصلك تنبيهات تاني عن "{toDelete?.title}".</p>
      </Modal>
    </div>
  );
}
