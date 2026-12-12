// قائمة مراجعة الأدمن: كل عملية من البائعين لازم تعدي من هنا
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '../../components/dashboard/DashboardLayout';
import PageHead from '../../components/dashboard/PageHead';
import { REQUESTS, adminChanged, kindOf, money } from '../../services/listings';
import { assetUrl, del, patch } from '../../services/api';
import { useApi } from '../../services/useApi';

export default function ReviewQueue() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [tab, setTab] = useState('all');
  const reviews = useApi('/admin/reviews');
  const accounts = useApi('/admin/users', { role: 'owner', status: 'pending' });
  const listings = (reviews.data || []).filter((x) => `${x.title} ${x.owner?.name} ${x.ref}`.includes(q));
  const owners = (accounts.data || []).filter((u) => `${u.name} ${u.email}`.includes(q));
  const [failed, setFailed] = useState('');
  const act = async (fn) => {
    setFailed('');
    try { await fn(); accounts.reload(); adminChanged(); } catch (e) { setFailed(e.message); }
  };
  const loadError = failed || reviews.error?.message || accounts.error?.message;

  const showL = tab !== 'accounts' && listings.filter((x) => tab === 'all' || (tab === 'ads' ? ['new', 'edit'].includes(kindOf(x)) : !['new', 'edit'].includes(kindOf(x))));
  const showA = (tab === 'all' || tab === 'accounts') ? owners : [];
  const tabs = [['all', 'الكل', listings.length + owners.length], ['ads', 'إعلانات وتعديلات', listings.filter((x) => ['new', 'edit'].includes(kindOf(x))).length], ['ops', 'طلبات حذف وإيقاف', listings.filter((x) => !['new', 'edit'].includes(kindOf(x))).length], ['accounts', 'حسابات البائعين', owners.length]];

  return (
    <Layout role="admin">
      <PageHead title="قائمة المراجعة" subtitle="لا يُنفَّذ أي إجراء من البائعين إلا بعد موافقتك" />
      <div className="row" style={{ marginBottom: 16 }}>
        {tabs.map(([k, l, n]) => <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l} {n}</button>)}
      </div>
      {loadError && <p className="note bad" role="alert">{loadError}</p>}
      <section className="card">
        {!reviews.loading && !showL.length && !showA.length && <p className="muted">{q ? 'لا توجد نتائج لهذا البحث.' : 'لا توجد طلبات بانتظار المراجعة.'}</p>}
        {showL.map((p) => (
          <div className="item" key={p.id}>
            <img src={assetUrl(p.images[0])} alt="" />
            <div className="grow"><b>{p.title}</b><small className="muted">{p.city}، {money(p.price)}</small></div>
            <span className="badge pending">{REQUESTS[kindOf(p)]}</span>
            <span>{p.owner?.name}</span>
            <Link className="btn" to={`/admin/reviews/${p.id}`}>مراجعة</Link>
          </div>
        ))}
        {showA.map((u) => (
          <div className="item" key={u.id}>
            <i className="avatar">{u.name[0]}</i>
            <div className="grow"><b>{u.name}</b><small className="muted">{u.email}</small></div>
            <span className="badge pending">طلب انضمام بائع</span>
            <div className="row">
              <button className="btn" onClick={() => act(() => patch(`/admin/users/${u.id}/status`, { status: 'active' }))}>موافقة</button>
              <button className="btn ghost red" onClick={() => act(() => del(`/admin/users/${u.id}`))}>رفض</button>
            </div>
          </div>
        ))}
      </section>
    </Layout>
  );
}
