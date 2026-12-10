// صفحة 28: الوارد والرد على الاستفسار
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, PageHeader } from '../components/ui.jsx';
import { useStore } from '../store.jsx';

export default function Inbox() {
  const { messages, update } = useStore();
  const [activeId, setActiveId] = useState(messages[0]?.id);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const active = messages.find((m) => m.id === activeId);

  if (!active) return <EmptyState title="الوارد فاضي" text="مفيش استفسارات لسه." />;

  const open = (id) => { setActiveId(id); setReply(''); setError(''); };
  const submit = (e) => {
    e.preventDefault();
    if (reply.trim().length < 5) return setError('اكتب رد من 5 حروف على الأقل');
    update('messages', active.id, { reply: reply.trim() });
    navigate('/inbox/sent');
  };

  return (
    <>
      <PageHeader title="الوارد" subtitle="رد على استفسارات المهتمين." />
      <div className="m4-inbox">
        <ul className="m4-list">
          {messages.map((m) => (
            <li key={m.id}>
              <button className={m.id === activeId ? 'm4-card m4-block m4-selected' : 'm4-card m4-block'} aria-pressed={m.id === activeId} onClick={() => open(m.id)}>
                <strong>{m.from}</strong>
                <p>{m.subject}</p>
                {m.reply && <span className="m4-badge">تم الرد</span>}
              </button>
            </li>
          ))}
        </ul>
        <section className="m4-card">
          <h2>{active.subject}</h2>
          <p><strong>{active.from}:</strong> {active.text}</p>
          {active.reply ? (
            <p className="m4-tinted m4-card"><strong>ردك:</strong> {active.reply}</p>
          ) : (
            <form className="m4-form" onSubmit={submit}>
              <label className="m4-field">
                <span>الرد على الاستفسار</span>
                <textarea rows="5" value={reply} onChange={(e) => { setReply(e.target.value); setError(''); }} />
                {error && <small role="alert">{error}</small>}
              </label>
              <button className="m4-btn m4-primary">إرسال الرد</button>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
