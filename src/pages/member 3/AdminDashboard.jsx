// صفحة 09
import StatCards from '../../components/dashboard/StatCards';
import PageHead from '../../components/dashboard/PageHead';
import { Link } from 'react-router-dom';
import Layout from '../../components/dashboard/DashboardLayout';
import { money, useListings } from '../../data/listings';

const WEEK = [['الخميس', 12], ['الجمعة', 18], ['السبت', 15], ['الأحد', 23], ['الإثنين', 19], ['الثلاثاء', 28], ['الأربعاء', 25]];

export default function AdminDashboard() {
  const all = useListings();
  const pending = all.filter((x) => x.status === 'pending');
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
      <StatCards items={[['المستخدمون', '2,486'], ['العقارات المنشورة', '598'], ['بانتظار المراجعة', pending.length], ['العقارات المُبلّغ عنها', 6]]} highlight={2} />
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
          <h2>البلاغات المفتوحة</h2>
          <div className="item"><span className="grow">معلومات عقارية غير صحيحة</span><b>4</b></div>
          <div className="item"><span className="grow">إعلان أو سعر يثير الشك</span><b>2</b></div>
        </section>
      </div>
    </Layout>
  );
}
