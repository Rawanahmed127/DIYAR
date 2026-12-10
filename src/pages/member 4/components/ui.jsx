import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../appointments.css';

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="m4-head">
    <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    {children}
  </div>
);

export const EmptyState = ({ title, text, to, action }) => (
  <div className="m4-state">
    <div className="m4-icon" aria-hidden="true">○</div>
    <h2>{title}</h2><p>{text}</p>
    {to && <Link className="m4-btn m4-primary" to={to}>{action}</Link>}
  </div>
);

export const SuccessState = ({ title, text, to, action }) => (
  <div className="m4-state">
    <div className="m4-icon m4-ok" aria-hidden="true">✓</div>
    <h1>{title}</h1><p>{text}</p>
    <Link className="m4-btn m4-primary" to={to}>{action}</Link>
  </div>
);

export function ConfirmModal({ title, text, confirmLabel, onConfirm, onClose }) {
  const ref = useRef(null);
  // <dialog> بيتكفل بحبس الـ focus وزرار Escape
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="m4-modal" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <h2>{title}</h2><p>{text}</p>
      <div className="m4-actions">
        <button className="m4-btn m4-danger" onClick={onConfirm}>{confirmLabel}</button>
        <button className="m4-btn" onClick={onClose}>رجوع</button>
      </div>
    </dialog>
  );
}
