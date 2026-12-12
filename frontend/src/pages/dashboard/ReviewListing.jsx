// صفحات 30 + 31 + 32 + 33
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Badge from '../../components/dashboard/Badge';
import Layout from '../../components/dashboard/DashboardLayout';
import Modal from '../../components/dashboard/Modal';
import { REQUESTS, adminChanged, kindOf, money, needsReview } from '../../services/listings';
import { assetUrl, post } from '../../services/api';
import { useApi } from '../../services/useApi';

export default function ReviewListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p, loading, error: loadError } = useApi(`/admin/reviews/${id}`);
  const [open, setOpen] = useState(!!useLocation().state?.reject);
  const [checked, setChecked] = useState(false);
  const [reason, setReason] = useState('صور غير كافية');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const kind = p ? kindOf(p) : 'new';
  const open_ = p ? needsReview(p) : false;
  const decide = async (path, body) => {
    setError('');
    try { await post(`/admin/reviews/${id}/${path}`, body); adminChanged(); navigate('/admin/reviews'); } catch (e) { setError(e.message); }
  };
  if (loading) return <Layout role="admin"><p className="muted">جاري التحميل…</p></Layout>;
  if (!p) return <Layout role="admin"><p>{loadError?.message || 'الإعلان غير موجود.'} <Link to="/admin/reviews">قائمة المراجعة</Link></p></Layout>;

  const reject = (e) => {
    e.preventDefault();
    if (note.trim().length < 10) return setError('اكتب ملاحظة واضحة للمالك (10 أحرف على الأقل).');
    decide('reject', { reason, note });
  };

  return (
    <Layout role="admin">
      <div className="head">
        <h1>مراجعة الإعلان {p.ref}</h1>
        <div className="row"><Badge status={p.status} />{open_ && <span className="badge pending">{REQUESTS[kind]}</span>}</div>
      </div>
      <div className="cols">
        <div>
          <article className="card">
            <img className="cover" src={assetUrl(p.images[0])} alt={p.title} />
            <a className="link" href={assetUrl(p.images[0])} target="_blank" rel="noreferrer">عرض الصورة بحجم كامل</a>
            <h2>{p.title}</h2><h2>{money(p.price)}</h2>
            <p className="muted">{p.district}، {p.city}</p>
            <div className="row note">{[[`${p.area} م²`, 'المساحة'], [p.beds, 'غرف النوم'], [p.baths, 'الحمامات'], [p.dealLabel, 'نوع الإعلان']].map(([v, l]) => <div className="grow" key={l}><b>{v}</b><br /><small>{l}</small></div>)}</div>
            <h2>وصف الإعلان</h2><p>{p.description}</p>
            <small className="muted">الحالة: {p.condition} · التأثيث: {p.furnished} · المرافق: {p.amenities.join('، ')}</small>
          </article>
        </div>
        <aside>
          <section className="card">
            {open_ && <>
              <h2>قرار المراجعة</h2>
              {kind !== 'new' && <p className="muted">طلب من المالك: <b>{REQUESTS[kind]}</b>. لا يتم تنفيذه إلا بموافقتك.</p>}
              <ul className="muted"><li>وضوح الصور وتطابقها مع الوصف</li><li>اكتمال المواصفات والموقع</li><li>وضوح السعر وتفاصيل الدفع</li></ul>
              <label className="note"><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} /> راجعت بيانات الإعلان وصوره.</label>
              <button className="btn block" disabled={!checked} onClick={() => decide('approve')}>{{ delete: 'الموافقة وحذف الإعلان', deactivate: 'الموافقة وإيقاف الإعلان', activate: 'الموافقة وتفعيل الإعلان' }[kind] || 'الموافقة ونشر الإعلان'}</button>
              {error && !open && <p className="red">{error}</p>}
              <button className="btn ghost block red" onClick={() => setOpen(true)}>رفض مع توضيح السبب</button>
            </>}
            {!open_ && p.status === 'active' && <>
              <h2>تم قبول الإعلان</h2>
              <div className="note"><b>الإعلان منشور الآن</b><br />تم إشعار {p.owner?.name} بقبول الإعلان.</div>
            </>}
            {!open_ && p.status === 'rejected' && <>
              <h2>تم رفض الإعلان</h2>
              <div className="note bad"><b>{p.rejectReason}</b><br />{p.rejectNote}</div>
              <p className="muted">تم إرسال السبب إلى المالك، ويمكنه تحديث الإعلان وإعادة إرساله.</p>
            </>}
            <Link className="btn ghost block" to="/admin/reviews">العودة لقائمة المراجعة</Link>
          </section>
          <section className="card"><h2>صاحب الإعلان</h2><b>{p.owner?.name}</b><p className="muted">مالك عقار</p></section>
        </aside>
      </div>
      {open && open_ && (
        <Modal title="رفض الإعلان" onClose={() => setOpen(false)}>
          <p className="muted">وضّح السبب ليساعد المالك على تصحيح الإعلان.</p>
          <form onSubmit={reject}>
            <label className="field">سبب الرفض *
              <select value={reason} onChange={(e) => setReason(e.target.value)}>{['صور غير كافية', 'بيانات غير صحيحة', 'سعر غير واضح', 'إعلان مكرر'].map((r) => <option key={r}>{r}</option>)}</select>
            </label>
            <label className="field">ملاحظات للمالك *<textarea rows="4" value={note} onChange={(e) => setNote(e.target.value)} /></label>
            {error && <p className="red">{error}</p>}
            <div className="row">
              <button className="btn danger grow">تأكيد الرفض وإرسال السبب</button>
              <button type="button" className="btn ghost" onClick={() => setOpen(false)}>العودة للمراجعة</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
