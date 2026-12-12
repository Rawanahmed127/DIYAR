// Page 36 — تأكيد إنهاء جلسة (Modal)
// Member 2 يقدر يستخدمه في صفحة "إعدادات الأمان":
//   <EndSessionModal open session={s} onClose={...} onConfirm={...} />
import Modal from '../../components/activity/Modal';
import Icon from '../../components/activity/Icon';

export default function EndSessionModal({ open, session, onClose, onConfirm }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon="logout"
      tone="danger"
      title="إنهاء الجلسة؟"
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>تراجع</button>
          <button className="btn btn-danger" onClick={onConfirm}>إنهاء الجلسة</button>
        </>
      }
    >
      <p>هيتم تسجيل الخروج من الجهاز ده فورًا، ولازم تسجل دخول تاني منه لو حبيت تستخدمه.</p>
      {session && (
        <div className="session-box">
          <Icon name="monitor" size={22} />
          <div>
            <strong>{session.device}</strong>
            <span>{session.location} · {session.lastActive}</span>
          </div>
        </div>
      )}
    </Modal>
  );
}
