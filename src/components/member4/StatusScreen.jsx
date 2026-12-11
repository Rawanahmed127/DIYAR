import Icon from './Icon';

// شاشة نجاح / تأكيد عامة — بتستخدمها صفحات 29 و 43 و 54
export default function StatusScreen({ icon = 'check', tone = 'success', title, text, children, actions }) {
  return (
    <section className="status-screen container">
      <div className="status-card">
        <div className={`status-icon status-icon-${tone}`}>
          <Icon name={icon} size={38} strokeWidth={2.5} />
        </div>
        <h1>{title}</h1>
        {text && <p className="status-text">{text}</p>}
        {children}
        {actions && <div className="status-actions">{actions}</div>}
      </div>
    </section>
  );
}
