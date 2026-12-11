// Page 16 — حجز معاينة
import { useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Icon from '../../components/member4/Icon';
import PropertyImage from '../../components/member4/PropertyImage';
import { useMember4 } from '../../context/Member4Context';
import { getProperty, timeSlots } from '../../data/member4Data';

const nextDays = (count = 10) =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return {
      iso: d.toISOString().slice(0, 10),
      weekday: d.toLocaleDateString('ar-EG', { weekday: 'short' }),
      day: d.toLocaleDateString('ar-EG', { day: 'numeric' }),
      month: d.toLocaleDateString('ar-EG', { month: 'short' }),
    };
  });

export default function BookViewing() {
  const { propertyId } = useParams();
  const property = getProperty(propertyId);
  const navigate = useNavigate();
  const { addViewing } = useMember4();
  const days = useMemo(() => nextDays(), []);

  const [form, setForm] = useState({ date: '', time: '', type: 'in-person', name: '', phone: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.date) e.date = 'اختار يوم المعاينة';
    if (!form.time) e.time = 'اختار الوقت المناسب';
    if (form.name.trim().length < 3) e.name = 'الاسم لازم يكون 3 حروف على الأقل';
    if (!/^01[0125][0-9]{8}$/.test(form.phone.trim())) e.phone = 'رقم موبايل مصري غير صحيح (مثال: 01012345678)';
    return e;
  };

  const onSubmit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    // محاكاة طلب API
    setTimeout(() => {
      const viewing = addViewing({ ...form, propertyId: property.id });
      navigate('/viewing-request-sent', { state: { viewingId: viewing.id, viewing } });
    }, 600);
  };

  return (
    <div className="container">
      <div className="page-head">
        <Link to={`/property/${property.id}`} className="back-link">
          <Icon name="arrowRight" size={16} /> رجوع لتفاصيل العقار
        </Link>
        <h1>حجز معاينة</h1>
        <p>اختار اليوم والوقت المناسبين وهنبعت طلبك للمالك فورًا.</p>
      </div>

      <div className="book-grid">
        <form className="card book-form" onSubmit={onSubmit} noValidate>
          {/* نوع المعاينة */}
          <div className="field">
            <label>نوع المعاينة</label>
            <div className="segmented">
              <button type="button" className={form.type === 'in-person' ? 'active' : ''} onClick={() => set('type', 'in-person')}>
                <Icon name="pin" size={16} /> معاينة حضورية
              </button>
              <button type="button" className={form.type === 'video' ? 'active' : ''} onClick={() => set('type', 'video')}>
                <Icon name="video" size={16} /> مكالمة فيديو
              </button>
            </div>
          </div>

          {/* اليوم */}
          <div className="field">
            <label>اختار اليوم</label>
            <div className="date-scroll" role="radiogroup" aria-label="اليوم">
              {days.map((d) => (
                <button
                  type="button"
                  key={d.iso}
                  role="radio"
                  aria-checked={form.date === d.iso}
                  className={`date-chip ${form.date === d.iso ? 'active' : ''}`}
                  onClick={() => set('date', d.iso)}
                >
                  <span>{d.weekday}</span>
                  <strong>{d.day}</strong>
                  <span>{d.month}</span>
                </button>
              ))}
            </div>
            {errors.date && <span className="error-text">{errors.date}</span>}
          </div>

          {/* الوقت */}
          <div className="field">
            <label>اختار الوقت</label>
            <div className="time-grid" role="radiogroup" aria-label="الوقت">
              {timeSlots.map((t) => (
                <button
                  type="button"
                  key={t}
                  role="radio"
                  aria-checked={form.time === t}
                  className={`time-chip ${form.time === t ? 'active' : ''}`}
                  onClick={() => set('time', t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {errors.time && <span className="error-text">{errors.time}</span>}
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="bv-name">الاسم بالكامل</label>
              <input id="bv-name" className={`input ${errors.name ? 'has-error' : ''}`} value={form.name}
                onChange={(e) => set('name', e.target.value)} placeholder="اكتب اسمك" />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="bv-phone">رقم الموبايل</label>
              <input id="bv-phone" type="tel" dir="ltr" inputMode="numeric" maxLength={11}
                className={`input ${errors.phone ? 'has-error' : ''}`} value={form.phone}
                onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))} placeholder="01xxxxxxxxx" />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="bv-notes">ملاحظات (اختياري)</label>
            <textarea id="bv-notes" className="textarea" maxLength={300} value={form.notes}
              onChange={(e) => set('notes', e.target.value)} placeholder="أي حاجة حابب المالك يعرفها قبل المعاينة" />
            <span className="char-count">{form.notes.length}/300</span>
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
            {submitting ? 'جاري الإرسال...' : 'تأكيد طلب المعاينة'}
          </button>
        </form>

        {/* ملخص العقار */}
        <aside className="card book-summary">
          <PropertyImage src={property.image} alt={property.title} className="book-summary-img" />
          <div className="book-summary-body">
            <h3>{property.title}</h3>
            <p className="muted-line"><Icon name="pin" size={15} /> {property.location}</p>
            <div className="prop-meta">
              <span>{property.beds} غرف</span>
              <span>{property.area} م²</span>
            </div>
            <div className="prop-price">{property.price}</div>
            <div className="book-note">
              <Icon name="alert" size={16} />
              <span>المالك هيأكد الموعد خلال 24 ساعة، وهيوصلك تنبيه بالتأكيد.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
