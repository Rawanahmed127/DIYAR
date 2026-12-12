// صفحة 09
import StatCards from '../../components/dashboard/StatCards';
import PageHead from '../../components/dashboard/PageHead';
import { Link } from 'react-router-dom';
import Layout from '../../components/dashboard/DashboardLayout';
import { REQUESTS, STATUS, kindOf, money } from '../../services/listings';
import { assetUrl, get } from '../../services/api';
import { useApi } from '../../services/useApi';
import { useAdminStats } from '../../services/useAdminStats';

export default function AdminDashboard() {
  const { data: stats, error } = useAdminStats();
  const pending = useApi('/admin/reviews').data || [];
  const openReports = (useApi('/admin/reports').data || []).filter((r) => r.status === 'open');
  const week = Array.from({ length: 7 }, (_, i) => {
    const ago = 6 - i;
    const day = new Date(Date.now() - ago * 864e5).toLocaleDateString('ar-EG', { weekday: 'long' });
    return [day, stats?.weekly?.find((w) => w.ago === ago)?.n || 0];
  });
  // الخلية اللي بتبدأ بـ = + - @ ممكن Excel ينفّذها كمعادلة
  const cell = (v) => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const report = async () => {
    let all;
    try { all = await get('/admin/properties'); } catch (e) { return window.alert(e.message); }
    const csv = '\ufeff' + ['الكود,العنوان,المالك,الحالة', ...all.map((x) => [x.ref, x.title, x.owner?.name, STATUS[x.status]].map(cell).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'diyar-report.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const max = Math.max(1, ...week.map(([, n]) => n));

  return (
    <Layout role="admin">
      <PageHead title="لوحة الإدارة" subtitle="الإعلانات والمستخدمون والبلاغات">
        <button className="btn ghost" onClick={report}>تنزيل التقرير</button>
      </PageHead>
      {error && <p className="note bad" role="alert">{error.message}</p>}
      <StatCards items={[['المستخدمون', stats?.users ?? '—'], ['العقارات المنشورة', stats?.activeListings ?? '—'], ['بانتظار المراجعة', stats?.pendingReviews ?? '—'], ['بلاغات مفتوحة', stats?.openReports ?? '—']]} highlight={2} />
      <section className="card">
        <div className="head">
          <h2>بانتظار المراجعة</h2>
          <Link className="link" to="/admin/reviews">عرض الكل</Link>
        </div>
        {!pending.length && <p className="muted">راجعت كل الإعلانات. الجديد منها سيظهر هنا.</p>}
        {pending.slice(0, 5).map((p) => (
          <div className="item" key={p.id}>
            <img src={assetUrl(p.images[0])} alt="" />
            <div className="grow"><b>{p.title}</b><small className="muted">{p.city}، {p.dealLabel}، {money(p.price)}</small></div>
            <span className="badge pending">{REQUESTS[kindOf(p)]}</span>
            <span>{p.owner?.name}</span>
            <Link className="btn" to={`/admin/reviews/${p.id}`}>مراجعة</Link>
          </div>
        ))}
      </section>
      <div className="cols">
        <section className="card">
          <h2>العقارات المضافة خلال أسبوع</h2>
          <div className="bars">
            {week.map(([d, n]) => (
              <div key={d}><small>{n}</small><i className={n === max ? 'top' : ''} style={{ height: Math.round((n / max) * 140) }} /><small className="muted">{d}</small></div>
            ))}
          </div>
        </section>
        <section className="card">
          <div className="head"><h2>البلاغات المفتوحة</h2><Link className="link" to="/admin/reports">عرض الكل</Link></div>
          {!openReports.length && <p className="muted">لا توجد بلاغات مفتوحة.</p>}
          {openReports.slice(0, 3).map((r) => <div className="item" key={r.id}><span className="grow">{r.reason}</span></div>)}
        </section>
      </div>
    </Layout>
  );
}
