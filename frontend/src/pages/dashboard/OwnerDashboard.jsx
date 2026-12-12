// صفحة 07 + 34
import StatCards from '../../components/dashboard/StatCards';
import PageHead from '../../components/dashboard/PageHead';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Badge from '../../components/dashboard/Badge';
import Layout from '../../components/dashboard/DashboardLayout';
import Modal from '../../components/dashboard/Modal';
import { REQUESTS, money } from '../../services/listings';
import { assetUrl, del, post } from '../../services/api';
import { useApi } from '../../services/useApi';
import { useAuth } from '../../context/AuthContext';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi('/owner/properties');
  const inquiries = useApi('/inquiries').data || [];
  const mine = data?.items || [];
  const [failed, setFailed] = useState('');
  const act = async (fn) => {
    setFailed('');
    try { await fn(); reload(); return true; } catch (e) { setFailed(e.message); return false; }
  };
  const requestChange = (id, type) => act(() => post(`/owner/properties/${id}/request`, { type }));
  const published = (x) => ['active', 'inactive', 'pending'].includes(x.status);
  const [filter, setFilter] = useState('all');
  const [target, setTarget] = useState(null);
  const navigate = useNavigate();
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView(); }, [hash]);
  const count = (s) => mine.filter((x) => x.status === s).length;
  const sum = (k) => mine.reduce((t, x) => t + (x[k] || 0), 0).toLocaleString('en-US');
  const rows = mine.filter((x) => filter === 'all' || x.status === filter);
  const tabs = [['all', 'الكل', mine.length], ['active', 'نشطة', count('active')], ['pending', 'قيد المراجعة', count('pending')], ['inactive', 'غير نشطة', count('inactive')], ['rejected', 'مرفوضة', count('rejected')], ['draft', 'مسودات', count('draft')]];

  return (
    <Layout role="owner">
      <PageHead title="عقاراتي" subtitle="تابع حالة إعلاناتك ومشاهداتها">
        <Link className="btn" to="/owner/properties/new">+ إضافة عقار</Link>
      </PageHead>
      {user?.pendingOwner && <p className="note" role="status">حسابك كبائع بانتظار موافقة الإدارة. تقدر تضيف عقاراتك وتجهّزها من دلوقتي، وهتتنشر بعد تفعيل حسابك ومراجعة كل إعلان.</p>}
      {(error || failed) && <p className="note bad" role="alert">{failed || error.message}</p>}
      <StatCards items={[['إجمالي العقارات', mine.length], ['مشاهدات الإعلانات', sum('views')], ['قيد المراجعة', count('pending')], ['الاستفسارات', sum('inquiries')]]} />
      <section className="card" id="listings">
                <div className="row">
          {tabs.map(([k, l, n]) => <button key={k} className={`chip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{l} {n}</button>)}
        </div>
        {loading && !data && <p className="muted">جاري التحميل…</p>}
        {data && rows.length === 0 && <p className="muted">لا توجد عقارات في هذا القسم.</p>}
        {rows.map((p) => (
          <div className="item" key={p.id}>
            <img src={assetUrl(p.images[0])} alt="" />
            <div className="grow"><b>{p.title}</b><small className="muted">{money(p.price)}، {p.city}</small></div>
            <Badge status={p.status} />
            {p.request && <span className="badge pending">بانتظار الإدارة: {REQUESTS[p.request]}</span>}
            <small>{p.views} مشاهدة، {p.inquiries || 0} استفسار</small>
            {!p.request && (
              <div className="row">
                <Link className="link" to={`/owner/properties/${p.id}/edit`}>تعديل</Link>
                {p.status === 'active' && <button className="link" onClick={() => requestChange(p.id, 'deactivate')}>طلب إيقاف</button>}
                {p.status === 'inactive' && <button className="link" onClick={() => requestChange(p.id, 'activate')}>طلب تفعيل</button>}
                <button className="link red" onClick={() => setTarget(p)}>{published(p) ? 'طلب حذف' : 'حذف'}</button>
              </div>
            )}
            {p.decision && <small className="red wide">رفضت الإدارة طلبك. {p.decision}</small>}
            {p.status === 'rejected' && <small className="red wide">{p.rejectReason}: {p.rejectNote}</small>}
          </div>
        ))}
      </section>
      <section className="card">
        <h2>آخر الاستفسارات</h2>
        {!inquiries.length && <p className="muted">لا توجد استفسارات بعد.</p>}
        {inquiries.slice(0, 3).map((q) => (
          <div className="item" key={q.id}><b>{q.from}</b><span className="grow">{q.messages[0]?.text}</span></div>
        ))}
      </section>
      {target && (
        <Modal title={published(target) ? 'إرسال طلب حذف العقار؟' : 'حذف هذا العقار نهائيًا؟'} onClose={() => setTarget(null)}>
          <p className="muted">{published(target) ? 'الحذف لا يتم إلا بعد موافقة الإدارة، ويبقى الإعلان منشورًا حتى ذلك الحين.' : 'راجع التفاصيل قبل المتابعة. لا يمكن التراجع عن الحذف.'}</p>
          <div className="card soft"><b>{target.title}</b><p className="muted">{money(target.price)}، {target.city}، {target.ref}</p></div>
          <div className="note bad"><b>سيُحذف الإعلان وصوره ويُسحب من قائمة المراجعة.</b><br />إذا كنت تريد تغيير البيانات فقط، استخدم «تعديل» بدلًا من الحذف.</div>
          <div className="row">
            <button className="btn danger grow" onClick={async () => { const t = target; setTarget(null); if (published(t)) requestChange(t.id, 'delete'); else if (await act(() => del(`/owner/properties/${t.id}`))) navigate('/deleted'); }}>{published(target) ? 'إرسال طلب الحذف' : 'حذف العقار نهائيًا'}</button>
            <button className="btn ghost" onClick={() => setTarget(null)}>الاحتفاظ بالعقار</button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
