// صفحة 52
import { Link } from 'react-router-dom';
import Layout from '../../components/dashboard/DashboardLayout';
import PageHead from '../../components/dashboard/PageHead';
import { money, useListings } from '../../data/listings';

export default function ReviewQueue() {
  const pending = useListings().filter((x) => x.status === 'pending');
  return (
    <Layout role="admin">
      <PageHead title="قائمة المراجعة" subtitle="راجع البيانات والصور قبل النشر" />
      <section className="card">
        {!pending.length && <p className="muted">لا توجد إعلانات بانتظار المراجعة.</p>}
        {pending.map((p) => (
          <div className="item" key={p.id}>
            <img src={p.images[0]} alt="" />
            <div className="grow"><b>{p.title}</b><small className="muted">{p.city}، {p.type}، {money(p.price)}</small></div>
            <span>{p.owner}</span>
            <Link className="btn" to={`/admin/reviews/${p.id}`}>مراجعة</Link>
          </div>
        ))}
      </section>
    </Layout>
  );
}
