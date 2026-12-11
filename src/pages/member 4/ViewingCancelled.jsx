// Page 54 — تم إلغاء المعاينة
import { Link, useLocation } from 'react-router-dom';
import StatusScreen from '../../components/member4/StatusScreen';
import Icon from '../../components/member4/Icon';
import { formatDate, getProperty } from '../../data/member4Data';

export default function ViewingCancelled() {
  const { state } = useLocation();
  const v = state?.viewing;
  const property = v ? getProperty(v.propertyId) : null;

  return (
    <StatusScreen
      icon="x"
      tone="danger"
      title="تم إلغاء المعاينة"
      text="تم إلغاء الموعد وبلغنا المالك. تقدر تحجز موعد جديد في أي وقت."
      actions={
        <>
          <Link to="/my-viewings" className="btn btn-primary">رجوع لمعايناتي</Link>
          {property && <Link to={`/book-viewing/${property.id}`} className="btn btn-outline">حجز موعد جديد</Link>}
        </>
      }
    >
      {v && (
        <div className="summary-box">
          <div className="summary-row"><span><Icon name="home" size={16} /> العقار</span><span>{property.title}</span></div>
          <div className="summary-row"><span><Icon name="calendar" size={16} /> الموعد</span><span>{formatDate(v.date)} - {v.time}</span></div>
          {v.cancelReason && <div className="summary-row"><span><Icon name="alert" size={16} /> السبب</span><span>{v.cancelReason}</span></div>}
        </div>
      )}
    </StatusScreen>
  );
}
