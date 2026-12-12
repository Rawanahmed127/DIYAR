// Page 35 — تأكيد إلغاء المعاينة (Modal)
import { useEffect, useState } from 'react';
import Modal from '../../components/activity/Modal';
import { formatDate } from '../../utils/format';

const reasons = ['تغيير في المواعيد', 'لقيت عقار تاني', 'السعر مش مناسب', 'سبب آخر'];

export default function CancelViewingModal({ open, viewing, property, error, onClose, onConfirm }) {
  const [reason, setReason] = useState(reasons[0]);
  const [other, setOther] = useState('');

  useEffect(() => {
    if (open) { setReason(reasons[0]); setOther(''); }
  }, [open]);

  const finalReason = reason === 'سبب آخر' ? other.trim() : reason;
  const canConfirm = reason !== 'سبب آخر' || other.trim().length > 2;

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon="calendar"
      tone="danger"
      title="إلغاء المعاينة؟"
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>تراجع</button>
          <button className="btn btn-danger" disabled={!canConfirm} onClick={() => onConfirm(finalReason)}>
            تأكيد الإلغاء
          </button>
        </>
      }
    >
      {viewing && (
        <p>
          هتلغي معاينة <strong>{property?.title}</strong> يوم {formatDate(viewing.date)} الساعة {viewing.time}.
          الخطوة دي مش هينفع ترجع فيها.
        </p>
      )}
      {error && <p className="error-text">{error}</p>}
      <div className="field" style={{ textAlign: 'right' }}>
        <label htmlFor="cancel-reason">سبب الإلغاء</label>
        <select id="cancel-reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
          {reasons.map((r) => <option key={r}>{r}</option>)}
        </select>
        {reason === 'سبب آخر' && (
          <input className="input" style={{ marginTop: 8 }} placeholder="اكتب السبب" value={other}
            onChange={(e) => setOther(e.target.value)} autoFocus />
        )}
      </div>
    </Modal>
  );
}
