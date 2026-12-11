// صفحة 07 + 34
import StatCards from '../../components/dashboard/StatCards';
import PageHead from '../../components/dashboard/PageHead';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Badge from '../../components/dashboard/Badge';
import Layout from '../../components/dashboard/DashboardLayout';
import Modal from '../../components/dashboard/Modal';
import { REQUESTS, money, remove, requestChange, useListings } from '../../data/listings';

export default function OwnerDashboard() {
  const mine = useListings().filter((x) => x.owner === 'عمر حسن');
  const published = (x) => x.status === 'active' || x.status === 'inactive';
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
      <StatCards items={[['إجمالي العقارات', mine.length], ['مشاهدات الإعلانات', sum('views')], ['قيد المراجعة', count('pending')], ['الاستفسارات', sum('inquiries')]]} />
      <section className="card" id="listings">
                <div className="row">
          {tabs.map(([k, l, n]) => <button key={k} className={`chip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{l} {n}</button>)}
        </div>
        {rows.length === 0 && <p className="muted">لا توجد عقارات في هذا القسم.</p>}
        {rows.map((p) => (
          <div className="item" key={p.id}>
            <img src={p.images[0]} alt="" />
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
            {p.status === 'rejected' && <small className="red wide">{p.reason}: {p.note}</small>}
          </div>
        ))}
      </section>
      <section className="card">
        <h2>آخر الاستفسارات</h2>
        {[['مريم أحمد', 'مهتمة بفيلا بالم هيلز العصرية'], ['يوسف علي', 'هل يمكنني المعاينة في عطلة نهاية الأسبوع؟']].map(([n, m]) => (
          <div className="item" key={n}><b>{n}</b><span className="grow">{m}</span></div>
        ))}
      </section>
      {target && (
        <Modal title={published(target) ? 'إرسال طلب حذف العقار؟' : 'حذف هذا العقار نهائيًا؟'} onClose={() => setTarget(null)}>
          <p className="muted">{published(target) ? 'الحذف لا يتم إلا بعد موافقة الإدارة، ويبقى الإعلان منشورًا حتى ذلك الحين.' : 'راجع التفاصيل قبل المتابعة. لا يمكن التراجع عن الحذف.'}</p>
          <div className="card soft"><b>{target.title}</b><p className="muted">{money(target.price)}، {target.city}، {target.id}</p></div>
          <div className="note bad"><b>سيُحذف الإعلان وصوره ويُسحب من قائمة المراجعة.</b><br />إذا كنت تريد تغيير البيانات فقط، استخدم «تعديل» بدلًا من الحذف.</div>
          <div className="row">
            <button className="btn danger grow" onClick={() => { if (published(target)) { requestChange(target.id, 'delete'); setTarget(null); } else { remove(target.id); navigate('/deleted'); } }}>{published(target) ? 'إرسال طلب الحذف' : 'حذف العقار نهائيًا'}</button>
            <button className="btn ghost" onClick={() => setTarget(null)}>الاحتفاظ بالعقار</button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
