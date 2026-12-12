// Page 27 — لا توجد تنبيهات
import { Link } from 'react-router-dom';
import Icon from '../../components/activity/Icon';
import { useAuth } from '../../context/AuthContext';

// Component بيتعرض جوه مركز التنبيهات لما الليستة تفضى
export function EmptyNotifications() {
  const { user } = useAuth();
  const owner = user?.role === 'owner';
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name="bell" size={44} /></div>
      <h2>لا توجد تنبيهات</h2>
      <p>مفيش أي تنبيهات جديدة دلوقتي. {owner ? 'هنبلغك أول ما يوصلك استفسار جديد أو تتغير حالة إعلاناتك.' : 'هنبلغك أول ما يحصل أي جديد في معايناتك أو عمليات البحث المحفوظة.'}</p>
      <div className="empty-actions">
        {owner ? (
          <>
            <Link to="/owner" className="btn btn-primary">عقاراتي</Link>
            <Link to="/inbox" className="btn btn-outline">الوارد</Link>
          </>
        ) : (
          <>
            <Link to="/properties" className="btn btn-primary">استكشف العقارات</Link>
            <Link to="/saved-searches" className="btn btn-outline">عمليات البحث المحفوظة</Link>
          </>
        )}
      </div>
    </div>
  );
}

// الصفحة المستقلة (route: /notifications/empty)
export default function NoNotifications() {
  return (
    <div className="container">
      <div className="page-head">
        <h1>مركز التنبيهات</h1>
      </div>
      <EmptyNotifications />
    </div>
  );
}
