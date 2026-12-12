// صفحة 08 + 53
import PageHead from '../../components/dashboard/PageHead';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/dashboard/DashboardLayout';
import { money } from '../../services/listings';
import { assetUrl, post, put } from '../../services/api';
import { useApi } from '../../services/useApi';

const EMPTY = { title: '', deal: 'للبيع', type: 'شقة', city: 'القاهرة الجديدة', district: 'إيستاون', condition: 'جاهز للسكن', beds: 3, baths: 2, area: '', furnished: 'غير مفروش', description: '', amenities: [], price: '', payment: 'دفع نقدي', flex: 'قابل للتفاوض', images: [] };

export default function PropertyForm() {
  const { id } = useParams();
  const { data, loading, error } = useApi(id && `/owner/properties/${id}`, undefined, { skip: !id });
  if (id && loading) return <Layout role="owner"><p className="muted">جاري التحميل…</p></Layout>;
  if (id && (error || !data)) return <Layout role="owner"><p>{error?.message || 'العقار غير موجود.'} <Link to="/owner">العودة للوحة</Link></p></Layout>;
  // الفورم بيستخدم الأسماء العربي، والباك بيقبلها
  const initial = id ? { ...EMPTY, ...data, deal: data.dealLabel, type: data.typeLabel } : EMPTY;
  return <Form key={id || 'new'} initial={initial} editing={!!id} />;
}

function Form({ initial, editing }) {
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(useLocation().state?.msg || '');
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const published = ['active', 'inactive', 'pending'].includes(initial.status);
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

  const send = async (isDraft) => {
    const body = { ...f, price: Number(f.price), draft: isDraft };
    setBusy(true); setMsg('');
    try {
      return await (editing ? put(`/owner/properties/${initial.id}`, body) : post('/owner/properties', body));
    } catch (e) {
      setErrors(e.data?.fields || {}); setMsg(e.message);
    } finally { setBusy(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.title.trim().length < 5) er.title = 'اكتب عنوانًا من 5 أحرف على الأقل';
    if (!(Number(f.area) > 0)) er.area = 'أدخل مساحة صحيحة';
    if (!(Number(f.price) > 0)) er.price = 'أدخل سعرًا صحيحًا';
    if (f.description.trim().length < 20) er.description = 'الوصف 20 حرفًا على الأقل';
    if (!f.images.length) er.images = 'أضف صورة واحدة على الأقل';
    setErrors(er);
    if (Object.keys(er).length) return setMsg('راجع الحقول المطلوبة.');
    const res = await send(false);
    if (res) navigate('/owner/submitted', { state: { title: f.title, price: f.price, city: f.city } });
  };

  const draft = async () => {
    const res = await send(true);
    if (!res) return;
    if (!editing) navigate(`/owner/properties/${res.id}/edit`, { replace: true, state: { msg: 'تم حفظ المسودة.' } });
    else setMsg('تم حفظ المسودة.');
  };

  return (
    <Layout role="owner">
      <PageHead title={editing ? 'تعديل العقار' : 'إضافة عقار'} subtitle="الحقول المميزة بعلامة * مطلوبة">
        {!published && <button className="btn ghost" disabled={busy} onClick={draft}>حفظ المسودة</button>}
      </PageHead>
      {msg && <p className="note" role="status">{msg}</p>}
      <div className="cols">
        <form onSubmit={submit} noValidate>
          <section className="card">
            <h2>المعلومات الأساسية</h2>
            <div className="row">{['للبيع', 'للإيجار'].map((d) => <button type="button" key={d} className={`chip ${f.deal === d ? 'on' : ''}`} onClick={() => set('deal', d)}>{d}</button>)}</div>
            <div className="grid">
              {field('title', 'عنوان العقار *')}
              {field('type', 'نوع العقار *', ['شقة', 'فيلا', 'دوبلكس', 'تاون هاوس', 'ستوديو'])}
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
                  <img src={assetUrl(src)} alt={i ? `صورة ${i + 1}` : 'الغلاف'} /><span>×</span>
                </button>
              ))}
              <label className="drop grow">+ أضف صورًا<input type="file" accept="image/png,image/jpeg" multiple onChange={addImages} /></label>
            </div>
            {errors.images && <small className="red">{errors.images}</small>}
          </section>
          <div className="card head">
            <small className="muted">بإرسال الإعلان، تؤكد أنك مخوّل بعرض هذا العقار.</small>
            <button className="btn" disabled={busy}>{editing ? 'حفظ وإرسال التعديلات' : 'إرسال للمراجعة'}</button>
          </div>
        </form>
        <aside>
          <div className="card">
            <h2>معاينة الإعلان</h2>
            {f.images[0] && <img className="cover" src={assetUrl(f.images[0])} alt="" />}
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
