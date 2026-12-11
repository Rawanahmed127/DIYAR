// صفحة 09
import StatCards from '../../components/dashboard/StatCards';
import PageHead from '../../components/dashboard/PageHead';
import { Link } from 'react-router-dom';
import Layout from '../../components/dashboard/DashboardLayout';
import { REQUESTS, kindOf, money, needsReview, useListings } from '../../data/listings';
import { useUsers } from '../../data/users';
import { useReports } from '../../data/reports';

const WEEK = [['الخميس', 12], ['الجمعة', 18], ['السبت', 15], ['الأحد', 23], ['الإثنين', 19], ['الثلاثاء', 28], ['الأربعاء', 25]];

export default function AdminDashboard() {
  const all = useListings();
  const pending = all.filter(needsReview);
  const users = useUsers();
  const openReports = useReports().filter((r) => r.status === 'open');
  const report = () => {
    const csv = '\ufeff' + ['الكود,العنوان,المالك,الحالة', ...all.map((x) => [x.id, x.title, x.owner, x.status].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'diyar-report.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const max = Math.max(...WEEK.map(([, n]) => n));

  return (
    <Layout role="admin">
      <PageHead title="لوحة الإدارة" subtitle="الإعلانات والمستخدمون والبلاغات">
        <button className="btn ghost" onClick={report}>تنزيل التقرير</button>
      </PageHead>
      <StatCards items={[['المستخدمون', users.length], ['العقارات المنشورة', all.filter((x) => x.status === 'active').length], ['بانتظار المراجعة', pending.length], ['بلاغات مفتوحة', openReports.length]]} highlight={2} />
      <section className="card">
        <div className="head">
          <h2>بانتظار المراجعة</h2>
          <Link className="link" to="/admin/reviews">عرض الكل</Link>
        </div>
        {!pending.length && <p className="muted">راجعت كل الإعلانات. الجديد منها سيظهر هنا.</p>}
        {pending.slice(0, 5).map((p) => (
          <div className="item" key={p.id}>
            <img src={p.images[0]} alt="" />
            <div className="grow"><b>{p.title}</b><small className="muted">{p.city}، {p.deal}، {money(p.price)}</small></div>
            <span className="badge pending">{REQUESTS[kindOf(p)]}</span>
            <span>{p.owner}</span>
            <Link className="btn" to={`/admin/reviews/${p.id}`}>مراجعة</Link>
          </div>
        ))}
      </section>
      <div className="cols">
        <section className="card">
          <h2>العقارات المضافة خلال أسبوع</h2>
          <div className="bars">
            {WEEK.map(([d, n]) => (
              <div key={d}><small>{n}</small><i className={n === max ? 'top' : ''} style={{ height: n * 5 }} /><small className="muted">{d}</small></div>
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
