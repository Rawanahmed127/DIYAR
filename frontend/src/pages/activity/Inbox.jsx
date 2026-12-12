// Page 28 — الوارد والرد على الاستفسار
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/activity/Icon';
import PropertyImage from '../../components/activity/PropertyImage';
import { useActivity } from '../../context/ActivityContext';
import { formatPrice } from '../../data/properties';

export default function Inbox() {
  const { inquiries, markInquiryRead, sendReply } = useActivity();
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null); // null = عرض الليستة على الموبايل
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const filtered = inquiries.filter((q) =>
    (q.from + q.propertyTitle).includes(query.trim())
  );
  const active = inquiries.find((q) => q.id === activeId) || null;
  const activeProp = active ? { title: active.propertyTitle, image: active.image, location: active.location, price: formatPrice({ price: active.price, deal: active.deal }) } : null;

  const select = (q) => {
    setActiveId(q.id);
    markInquiryRead(q.id);
    setReply('');
    setError('');
  };

  const onSend = async (e) => {
    e.preventDefault();
    if (reply.trim().length < 2) { setError('اكتب رد الأول'); return; }
    try {
      await sendReply(active.id, reply.trim());
      navigate('/reply-sent', { state: { to: active.from, property: activeProp.title } });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <h1>الوارد</h1>
        <p>استفسارات المهتمين بعقاراتك — رد عليهم بسرعة.</p>
      </div>

      <div className={`inbox ${active ? 'has-active' : ''}`}>
        {/* ليستة الرسائل */}
        <aside className="inbox-list card">
          <div className="inbox-search">
            <Icon name="search" size={16} />
            <input placeholder="ابحث بالاسم أو العقار" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="بحث" />
          </div>
          {filtered.length === 0 && <p className="inbox-empty">مفيش نتائج</p>}
          <ul>
            {filtered.map((q) => {
              const last = q.messages[q.messages.length - 1];
              return (
                <li key={q.id}>
                  <button className={`inbox-item ${activeId === q.id ? 'active' : ''} ${q.read ? '' : 'unread'}`} onClick={() => select(q)}>
                    <span className="avatar">{q.from.charAt(0)}</span>
                    <span className="inbox-item-text">
                      <span className="inbox-item-top">
                        <strong>{q.from}</strong>
                        <small>{q.time}</small>
                      </span>
                      <span className="inbox-item-prop">{q.propertyTitle}</span>
                      <span className="inbox-item-last">{last && last.sender === 'me' ? 'أنت: ' : ''}{last?.text}</span>
                    </span>
                    {!q.read && <span className="unread-dot" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* المحادثة */}
        <section className="inbox-thread card">
          {!active ? (
            <div className="thread-placeholder">
              <Icon name="mail" size={44} />
              <p>اختار استفسار من القائمة علشان تقرأه وترد عليه</p>
            </div>
          ) : (
            <>
              <header className="thread-head">
                <button className="thread-back" onClick={() => setActiveId(null)} aria-label="رجوع">
                  <Icon name="arrowRight" size={20} />
                </button>
                <span className="avatar">{active.from.charAt(0)}</span>
                <div className="thread-head-text">
                  <strong>{active.from}</strong>
                  <small dir="ltr">{active.email}</small>
                </div>
              </header>

              <div className="thread-prop">
                <PropertyImage src={activeProp.image} alt={activeProp.title} className="thread-prop-img" />
                <div>
                  <strong>{activeProp.title}</strong>
                  <span className="muted-small">{activeProp.location} · {activeProp.price}</span>
                </div>
              </div>

              <div className="thread-messages">
                {active.messages.map((m) => (
                  <div key={m.id} className={`bubble ${m.sender === 'me' ? 'me' : 'them'}`}>
                    <p>{m.text}</p>
                    <small>{m.time}</small>
                  </div>
                ))}
              </div>

              <form className="thread-reply" onSubmit={onSend}>
                <textarea
                  className={`textarea ${error ? 'has-error' : ''}`}
                  rows={3}
                  placeholder="اكتب ردك هنا..."
                  value={reply}
                  maxLength={1000}
                  onChange={(e) => { setReply(e.target.value); setError(''); }}
                />
                {error && <span className="error-text">{error}</span>}
                <div className="thread-reply-actions">
                  <span className="char-count">{reply.length}/1000</span>
                  <button type="submit" className="btn btn-primary"><Icon name="send" size={16} /> إرسال الرد</button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
