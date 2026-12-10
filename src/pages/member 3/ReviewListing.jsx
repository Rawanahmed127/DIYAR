// صفحات 30 + 31 + 32 + 33
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Badge from '../../components/dashboard/Badge';
import Layout from '../../components/dashboard/DashboardLayout';
import Modal from '../../components/dashboard/Modal';
import { money, patch, useListings } from '../../data/listings';

export default function ReviewListing() {
  const { id } = useParams();
  const p = useListings().find((x) => x.id === id);
  const [open, setOpen] = useState(!!useLocation().state?.reject);
  const [checked, setChecked] = useState(false);
  const [reason, setReason] = useState('صور غير كافية');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  if (!p) return <Layout role="admin"><p>الإعلان غير موجود. <Link to="/admin/reviews">قائمة المراجعة</Link></p></Layout>;

  const reject = (e) => {
    e.preventDefault();
    if (note.trim().length < 10) return setError('اكتب ملاحظة واضحة للمالك (10 أحرف على الأقل).');
    patch(p.id, { status: 'rejected', reason, note });
    setOpen(false);
  };

  return (
    <Layout role="admin">
      <div className="head">
        <h1>مراجعة الإعلان {p.id}</h1>
        <Badge status={p.status} />
      </div>
      <div className="cols">
        <div>
          <article className="card">
            <img className="cover" src={p.images[0]} alt={p.title} />
            <a className="link" href={p.images[0]} target="_blank" rel="noreferrer">عرض الصورة بحجم كامل</a>
            <h2>{p.title}</h2><h2>{money(p.price)}</h2>
            <p className="muted">{p.district}، {p.city}</p>
            <div className="row note">{[[`${p.area} م²`, 'المساحة'], [p.beds, 'غرف النوم'], [p.baths, 'الحمامات'], [p.deal, 'نوع الإعلان']].map(([v, l]) => <div className="grow" key={l}><b>{v}</b><br /><small>{l}</small></div>)}</div>
            <h2>وصف الإعلان</h2><p>{p.description}</p>
            <small className="muted">الحالة: {p.condition} · التأثيث: {p.furnished} · المرافق: {p.amenities.join('، ')}</small>
          </article>
        </div>
        <aside>
          <section className="card">
            {p.status === 'pending' && <>
              <h2>قرار المراجعة</h2>
              <ul className="muted"><li>وضوح الصور وتطابقها مع الوصف</li><li>اكتمال المواصفات والموقع</li><li>وضوح السعر وتفاصيل الدفع</li></ul>
              <label className="note"><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} /> راجعت بيانات الإعلان وصوره.</label>
              <button className="btn block" disabled={!checked} onClick={() => patch(p.id, { status: 'active' })}>الموافقة ونشر الإعلان</button>
              <button className="btn ghost block red" onClick={() => setOpen(true)}>رفض مع توضيح السبب</button>
            </>}
            {p.status === 'active' && <>
              <h2>تم قبول الإعلان</h2>
              <div className="note"><b>الإعلان منشور الآن</b><br />تم إشعار {p.owner} بقبول الإعلان.</div>
            </>}
            {p.status === 'rejected' && <>
              <h2>تم رفض الإعلان</h2>
              <div className="note bad"><b>{p.reason}</b><br />{p.note}</div>
              <p className="muted">تم إرسال السبب إلى المالك، ويمكنه تحديث الإعلان وإعادة إرساله.</p>
            </>}
            <Link className="btn ghost block" to="/admin/reviews">العودة لقائمة المراجعة</Link>
          </section>
          <section className="card"><h2>صاحب الإعلان</h2><b>{p.owner}</b><p className="muted">مالك عقار · بريد موثّق</p></section>
        </aside>
      </div>
      {open && p.status === 'pending' && (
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
