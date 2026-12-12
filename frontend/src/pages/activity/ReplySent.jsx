// Page 29 — تم إرسال الرد
import { Link, useLocation } from 'react-router-dom';
import StatusScreen from '../../components/activity/StatusScreen';

export default function ReplySent() {
  const { state } = useLocation();

  return (
    <StatusScreen
      icon="send"
      title="تم إرسال الرد"
      text={
        state?.to
          ? `ردك وصل لـ ${state.to} بخصوص "${state.property}". هيوصلك تنبيه لو رد عليك.`
          : 'ردك اتبعت بنجاح، وهيوصلك تنبيه لو فيه رد جديد.'
      }
      actions={
        <>
          <Link to="/inbox" className="btn btn-primary">رجوع للوارد</Link>
          <Link to="/owner" className="btn btn-outline">لوحة المالك</Link>
        </>
      }
    />
  );
}
