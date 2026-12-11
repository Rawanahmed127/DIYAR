import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import AccountShell from "../../components/account/AccountShell";
import SelectField from "../../components/account/SelectField";
import FormField from "../../components/auth/FormField";
import { mockUser, cities, languages } from "../../data/mockAccount";
import { useAuth } from "../../context/AuthContext";
import { useListings } from "../../data/listings";

const ROLE_TYPE = { buyer: "مشتري / مستأجر", owner: "مالك عقار" };

const pick = (u) => ({
  firstName: u.firstName,
  lastName: u.lastName,
  phone: u.phone,
  city: u.city,
  language: u.language,
  accountType: u.accountType,
});

export default function ProfilePage() {
  const { user } = useAuth();
  const owner = user?.role === "owner";
  const mine = useListings();
  const [first, ...rest] = (user?.name || "").split(" ");
  const [saved, setSaved] = useState(() => ({ ...pick(mockUser), firstName: first || mockUser.firstName, lastName: rest.join(" ") || mockUser.lastName, accountType: ROLE_TYPE[user?.role] }));
  const [form, setForm] = useState(saved);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: اربطي هنا بالـ API (حفظ البيانات الشخصية)
    console.log("save profile", form);
    setSaved(form);
    setMessage("تم حفظ التعديلات.");
  };

  const handleReset = () => {
    setForm(saved);
    setMessage("");
  };

  const aside = (
    <>
      <section className="account-card account-greeting">
        <h2>أهلًا، {saved.firstName}</h2>
        <p className="account-greeting__email">{user?.email || mockUser.email}</p>
        <p className="account-greeting__since">عضو منذ {mockUser.memberSince}</p>
        <hr className="account-divider" />
        <dl className="account-stats">
          {owner ? (
            <>
              <div><dt>إعلاناتي</dt><dd>{mine.length}</dd></div>
              <div><dt>الاستفسارات</dt><dd>{mine.reduce((t, x) => t + (x.inquiries || 0), 0)}</dd></div>
            </>
          ) : (
            <>
              <div><dt>المفضلة</dt><dd>{mockUser.stats.favorites}</dd></div>
              <div><dt>المعاينات</dt><dd>{mockUser.stats.viewings}</dd></div>
              <div><dt>بحث محفوظ</dt><dd>{mockUser.stats.savedSearches}</dd></div>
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
            <FormField label="البريد الإلكتروني" id="email" type="email" value={user?.email || mockUser.email} readOnly />
            <div className="account-email__meta">
              {mockUser.emailVerified && (
                <span className="badge"><Check size={12} strokeWidth={3} /> بريد موثّق</span>
              )}
              {/* TODO: افتحي خطوات تغيير البريد هنا */}
              <button type="button" className="account-link">تغيير البريد الإلكتروني</button>
            </div>
          </div>

          <div className="account-row">
            <FormField label="رقم الهاتف" id="phone" type="tel" value={form.phone} onChange={handleChange} />
            <SelectField label="المدينة" id="city" options={cities} value={form.city} onChange={handleChange} />
          </div>

          <div className="account-row">
            <SelectField label="اللغة المفضلة" id="language" options={languages} value={form.language} onChange={handleChange} />
            <SelectField label="نوع الحساب" id="accountType" options={[ROLE_TYPE[user?.role] || ROLE_TYPE.buyer]} value={ROLE_TYPE[user?.role] || ROLE_TYPE.buyer} disabled />
          </div>

          <hr className="account-divider" />

          <div className="account-actions">
            <button type="submit" className="btn-primary">حفظ التعديلات</button>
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