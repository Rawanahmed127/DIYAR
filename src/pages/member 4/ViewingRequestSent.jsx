// Page 43 — تم إرسال طلب المعاينة
import { Link, useLocation } from 'react-router-dom';
import StatusScreen from '../../components/member4/StatusScreen';
import Icon from '../../components/member4/Icon';
import { formatDate, getProperty } from '../../data/member4Data';

export default function ViewingRequestSent() {
  const { state } = useLocation();
  const v = state?.viewing;
  const property = v ? getProperty(v.propertyId) : null;

  return (
    <StatusScreen
      title="تم إرسال طلب المعاينة"
      text="طلبك وصل للمالك بنجاح، وهيوصلك تنبيه أول ما يأكد الموعد."
      actions={
        <>
          <Link to="/my-viewings" className="btn btn-primary">عرض معايناتي</Link>
          <Link to="/properties" className="btn btn-outline">استكشف عقارات أكتر</Link>
        </>
      }
    >
      {v && (
        <div className="summary-box">
          <div className="summary-row"><span><Icon name="home" size={16} /> العقار</span><span>{property.title}</span></div>
          <div className="summary-row"><span><Icon name="calendar" size={16} /> اليوم</span><span>{formatDate(v.date)}</span></div>
          <div className="summary-row"><span><Icon name="clock" size={16} /> الوقت</span><span>{v.time}</span></div>
          <div className="summary-row">
            <span><Icon name={v.type === 'video' ? 'video' : 'pin'} size={16} /> النوع</span>
            <span>{v.type === 'video' ? 'مكالمة فيديو' : 'معاينة حضورية'}</span>
          </div>
        </div>
      )}
    </StatusScreen>
  );
}
