import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import AccountShell from "../../components/account/AccountShell";
import SelectField from "../../components/account/SelectField";
import FormField from "../../components/auth/FormField";
import { put } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../services/useApi";

const ROLE_TYPE = { buyer: "مشتري / مستأجر", owner: "مالك عقار" };
const CITIES = ["القاهرة الجديدة", "القاهرة", "الجيزة", "الشيخ زايد", "الإسكندرية", "أخرى"];
const LANGUAGES = ["العربية", "English"];
const withCurrent = (list, v) => (v && !list.includes(v) ? [v, ...list] : list);
const sinceLabel = (ts) => (ts ? new Date(String(ts).replace(" ", "T")).toLocaleDateString("ar-EG", { month: "long", year: "numeric" }) : "");

const pick = (u = {}) => ({
  firstName: u.firstName || "",
  lastName: u.lastName || "",
  phone: u.phone || "",
  city: u.city || CITIES[0],
  language: u.language || LANGUAGES[0],
});

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const owner = user?.role === "owner";
  const { data, reload } = useApi("/account");
  const profile = data?.user || user;
  const stats = data?.stats || {};
  const [saved, setSaved] = useState(() => pick(user));
  const [form, setForm] = useState(saved);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // أول ما بيانات الحساب توصل من السيرفر نملا الفورم
  useEffect(() => {
    if (!data?.user) return;
    const next = pick(data.user);
    setSaved(next);
    setForm(next);
  }, [data]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await put("/account/profile", form);
      setSaved(form);
      setMessage("تم حفظ التعديلات.");
      refresh();
      reload();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm(saved);
    setMessage("");
  };

  const aside = (
    <>
      <section className="account-card account-greeting">
        <h2>أهلًا، {saved.firstName}</h2>
        <p className="account-greeting__email">{profile?.email}</p>
        <p className="account-greeting__since">عضو منذ {sinceLabel(profile?.joined)}</p>
        <hr className="account-divider" />
        <dl className="account-stats">
          {owner ? (
            <>
              <div><dt>إعلاناتي</dt><dd>{stats.listings ?? 0}</dd></div>
              <div><dt>الاستفسارات</dt><dd>{stats.inquiries ?? 0}</dd></div>
            </>
          ) : (
            <>
              <div><dt>المفضلة</dt><dd>{stats.favorites ?? 0}</dd></div>
              <div><dt>المعاينات</dt><dd>{stats.viewings ?? 0}</dd></div>
              <div><dt>بحث محفوظ</dt><dd>{stats.savedSearches ?? 0}</dd></div>
            </>
          )}
        </dl>
      </section>

      <section className="account-card account-card--soft account-privacy">
        <h2>بياناتك ليست إعلانًا.</h2>
        <p>{owner ? "لا نعرض رقم هاتفك أو بريدك للمشترين، إلا عند ردك على استفسار." : "لا نعرض رقم هاتفك أو بريدك للملاك، إلا عند إرسال استفسار أو طلب معاينة."}</p>
        <Link to="/account/security">يمكنك إدارة كلمة المرور والجلسات من إعدادات الأمان.</Link>
      </section>
    </>
  );

  return (
    <AccountShell
      crumb="البيانات الشخصية"
      title="حسابك، على طريقتك."
      subtitle="حدّث بياناتك لتبقى كل خطوة أقرب إليك."
      aside={aside}
    >
      <form className="account-card" onSubmit={handleSubmit}>
        <h2>البيانات الشخصية</h2>
        <p className="account-card__sub">معلومات تُستخدم عند تقديم الطلبات والتواصل.</p>

        <div className="account-form">
          <div className="account-row">
            <FormField label="الاسم الأول" id="firstName" value={form.firstName} onChange={handleChange} required />
            <FormField label="اسم العائلة" id="lastName" value={form.lastName} onChange={handleChange} required />
          </div>

          <div className="account-email">
            <FormField label="البريد الإلكتروني" id="email" type="email" value={profile?.email || ""} readOnly />
            <div className="account-email__meta">
              {profile?.emailVerified && (
                <span className="badge"><Check size={12} strokeWidth={3} /> بريد موثّق</span>
              )}
            </div>
          </div>

          <div className="account-row">
            <FormField label="رقم الهاتف" id="phone" type="tel" value={form.phone} onChange={handleChange} />
            <SelectField label="المدينة" id="city" options={withCurrent(CITIES, form.city)} value={form.city} onChange={handleChange} />
          </div>

          <div className="account-row">
            <SelectField label="اللغة المفضلة" id="language" options={withCurrent(LANGUAGES, form.language)} value={form.language} onChange={handleChange} />
            <SelectField label="نوع الحساب" id="accountType" options={[ROLE_TYPE[user?.role] || ROLE_TYPE.buyer]} value={ROLE_TYPE[user?.role] || ROLE_TYPE.buyer} disabled />
          </div>

          <hr className="account-divider" />

          <div className="account-actions">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "جاري الحفظ..." : "حفظ التعديلات"}</button>
            <button type="button" className="btn-secondary" onClick={handleReset}>إلغاء التغييرات</button>
          </div>

          <p className="account-note" role="status">
            {message || "ستُطبَّق التعديلات على حسابك فور حفظها."}
          </p>
        </div>
      </form>
    </AccountShell>
  );
}