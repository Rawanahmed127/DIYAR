// صفحة 08 + 53
import villa from '../../assets/Modern-villa.png';
import PageHead from '../../components/dashboard/PageHead';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/dashboard/DashboardLayout';
import { money, saveListing, useListings } from '../../data/listings';

const EMPTY = { title: '', deal: 'للبيع', type: 'شقة', city: 'القاهرة الجديدة', district: 'إيستاون', condition: 'جاهز للسكن', beds: 3, baths: 2, area: '', furnished: 'غير مفروش', description: '', amenities: [], price: '', payment: 'دفع نقدي', flex: 'قابل للتفاوض', images: [] };

export default function PropertyForm() {
  const { id } = useParams();
  const existing = useListings().find((x) => x.id === id);
  if (id && !existing) return <Layout role="owner"><p>العقار غير موجود. <Link to="/owner">العودة للوحة</Link></p></Layout>;
  return <Form key={id || 'new'} initial={existing || EMPTY} editing={!!id} />;
}

function Form({ initial, editing }) {
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(useLocation().state?.msg || '');
  const navigate = useNavigate();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));

  // دالة وليست component حتى لا يفقد الحقل التركيز أثناء الكتابة
  const field = (name, label, options, type = 'text') => (
    <label className="field">{label}
      {options
        ? <select value={f[name]} onChange={(e) => set(name, e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>
        : <input type={type} min={type === 'number' ? 1 : undefined} value={f[name]} onChange={(e) => set(name, e.target.value)} />}
      {errors[name] && <small className="red">{errors[name]}</small>}
    </label>
  );

  const addImages = (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    const ok = files.filter((x) => /image\/(jpeg|png)/.test(x.type) && x.size <= 10 * 1024 * 1024).slice(0, 12 - f.images.length);
    setMsg(ok.length < files.length ? 'بعض الصور لم تُضف: JPG أو PNG، حتى 10 ميجابايت، بحد أقصى 12 صورة.' : '');
    ok.forEach((file) => {
      const r = new FileReader();
      r.onload = () => setF((s) => ({ ...s, images: [...s.images, r.result] }));
      r.readAsDataURL(file);
    });
  };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.title.trim().length < 5) er.title = 'اكتب عنوانًا من 5 أحرف على الأقل';
    if (!(Number(f.area) > 0)) er.area = 'أدخل مساحة صحيحة';
    if (!(Number(f.price) > 0)) er.price = 'أدخل سعرًا صحيحًا';
    if (f.description.trim().length < 20) er.description = 'الوصف 20 حرفًا على الأقل';
    if (!f.images.length) er.images = 'أضف صورة واحدة على الأقل';
    setErrors(er);
    if (Object.keys(er).length) return setMsg('راجع الحقول المطلوبة.');
    const isEdit = editing && ['active', 'inactive'].includes(initial.status);
    const item = saveListing({ ...f, price: Number(f.price), status: 'pending', request: isEdit ? 'edit' : 'new', decision: undefined });
    navigate('/owner/submitted', { state: { id: item.id } });
  };

  const draft = () => {
    const item = saveListing({ ...f, status: 'draft', images: f.images.length ? f.images : [villa] });
    navigate(`/owner/properties/${item.id}/edit`, { replace: true, state: { msg: 'تم حفظ المسودة.' } });
    setMsg('تم حفظ المسودة.');
  };

  return (
    <Layout role="owner">
      <PageHead title={editing ? 'تعديل العقار' : 'إضافة عقار'} subtitle="الحقول المميزة بعلامة * مطلوبة">
        <button className="btn ghost" onClick={draft}>حفظ المسودة</button>
      </PageHead>
      {msg && <p className="note" role="status">{msg}</p>}
      <div className="cols">
        <form onSubmit={submit} noValidate>
          <section className="card">
            <h2>المعلومات الأساسية</h2>
            <div className="row">{['للبيع', 'للإيجار'].map((d) => <button type="button" key={d} className={`chip ${f.deal === d ? 'on' : ''}`} onClick={() => set('deal', d)}>{d}</button>)}</div>
            <div className="grid">
              {field('title', 'عنوان العقار *')}
              {field('type', 'نوع العقار *', ['شقة', 'فيلا', 'دوبلكس', 'منزل'])}
              {field('city', 'المدينة *', ['القاهرة الجديدة', 'الشيخ زايد', '6 أكتوبر'])}
              {field('district', 'الحي / الكمبوند *', ['إيستاون', 'ويستاون', 'بالم هيلز'])}
              {field('condition', 'حالة العقار *', ['جاهز للسكن', 'تحت الإنشاء', 'يحتاج تشطيب'])}
            </div>
          </section>
          <section className="card">
            <h2>المواصفات</h2>
            <div className="grid">
              {field('beds', 'غرف النوم *', [1, 2, 3, 4, 5, 6])}
              {field('baths', 'الحمامات *', [1, 2, 3, 4])}
              {field('area', 'المساحة (م²) *', null, 'number')}
              {field('furnished', 'التأثيث', ['غير مفروش', 'مفروش', 'نصف مفروش'])}
            </div>
            <label className="field">الوصف *
              <textarea rows="3" value={f.description} onChange={(e) => set('description', e.target.value)} />
              {errors.description && <small className="red">{errors.description}</small>}
            </label>
            <div className="row">
              {['حديقة', 'موقف سيارات', 'أمن', 'شرفة', 'مسبح'].map((a) => {
                const on = f.amenities.includes(a);
                return <button type="button" key={a} aria-pressed={on} className={`chip ${on ? 'picked' : ''}`} onClick={() => set('amenities', on ? f.amenities.filter((x) => x !== a) : [...f.amenities, a])}>{on ? '✓' : '+'} {a}</button>;
              })}
            </div>
          </section>
          <section className="card">
            <h2>السعر</h2>
            <div className="grid">
              {field('price', 'السعر المطلوب (ج.م) *', null, 'number')}
              {field('payment', 'تفاصيل الدفع', ['دفع نقدي', 'تقسيط'])}
              {field('flex', 'مرونة السعر', ['قابل للتفاوض', 'سعر نهائي'])}
            </div>
          </section>
          <section className="card">
            <h2>الصور</h2>
            <div className="row">
              {f.images.map((src, i) => (
                <button type="button" className="thumb" key={i} title="حذف الصورة" onClick={() => set('images', f.images.filter((_, n) => n !== i))}>
                  <img src={src} alt={i ? `صورة ${i + 1}` : 'الغلاف'} /><span>×</span>
                </button>
              ))}
              <label className="drop grow">+ أضف صورًا<input type="file" accept="image/png,image/jpeg" multiple onChange={addImages} /></label>
            </div>
            {errors.images && <small className="red">{errors.images}</small>}
          </section>
          <div className="card head">
            <small className="muted">بإرسال الإعلان، تؤكد أنك مخوّل بعرض هذا العقار.</small>
            <button className="btn">{editing ? 'حفظ وإرسال التعديلات' : 'إرسال للمراجعة'}</button>
          </div>
        </form>
        <aside>
          <div className="card">
            <h2>معاينة الإعلان</h2>
            {f.images[0] && <img className="cover" src={f.images[0]} alt="" />}
            <h2>{money(f.price)}</h2><b>{f.title || 'عنوان العقار'}</b>
            <p className="muted">{f.district}، {f.city}</p>
            <p>{f.beds} غرف · {f.baths} حمام · {f.area || 0} م²</p>
          </div>
          <div className="card soft"><h2>قبل الإرسال</h2><p className="muted">نراجع جميع الإعلانات الجديدة قبل نشرها. المعلومات الدقيقة تسرّع الموافقة.</p></div>
        </aside>
      </div>
    </Layout>
  );
}
