// صفحة 16: حجز معاينة
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/ui.jsx';
import { property, timeSlots } from '../data.js';
import { useStore } from '../store.jsx';

const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function validate(f) {
  const e = {};
  if (f.name.trim().length < 3) e.name = 'اكتب اسمك (3 حروف على الأقل)';
  if (!/^01[0125]\d{8}$/.test(f.phone)) e.phone = 'اكتب رقم موبايل مصري من 11 رقم';
  if (!f.date) e.date = 'اختار يوم المعاينة';
  else if (f.date < today()) e.date = 'اختار يوم من النهارده أو بعده';
  if (!f.time) e.time = 'اختار الميعاد';
  return e;
}

export default function BookViewing() {
  const { add } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', date: '', time: '', notes: '' });
  const [errors, setErrors] = useState({});
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    add('appointments', { title: property.title, location: property.location, date: form.date, time: form.time, status: 'في انتظار التأكيد' });
    navigate('/appointments/sent');
  };

  const field = (name, label, control) => (
    <label className="m4-field">
      <span>{label}</span>{control}
      {errors[name] && <small role="alert">{errors[name]}</small>}
    </label>
  );

  return (
    <>
      <PageHeader title="حجز معاينة" subtitle="اختار الميعاد المناسب وهنأكد معاك." />
      <div className="m4-split">
        <form className="m4-card m4-form" onSubmit={submit} noValidate>
          {field('name', 'الاسم', <input name="name" value={form.name} onChange={set} autoComplete="name" />)}
          {field('phone', 'رقم الموبايل', <input name="phone" type="tel" inputMode="numeric" dir="ltr" value={form.phone} onChange={set} />)}
          {field('date', 'يوم المعاينة', <input name="date" type="date" min={today()} value={form.date} onChange={set} />)}
          {field('time', 'الميعاد',
            <select name="time" value={form.time} onChange={set}>
              <option value="">اختار الميعاد</option>
              {timeSlots.map((t) => <option key={t}>{t}</option>)}
            </select>)}
          {field('notes', 'ملاحظات (اختياري)', <textarea name="notes" rows="3" value={form.notes} onChange={set} />)}
          <button className="m4-btn m4-primary">إرسال طلب المعاينة</button>
        </form>
        <aside className="m4-card m4-tinted">
          <h2>{property.title}</h2><p>{property.location}</p><strong>{property.price}</strong>
        </aside>
      </div>
    </>
  );
}
