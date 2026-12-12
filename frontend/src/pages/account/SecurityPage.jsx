import { useState } from "react";
import { del, put } from "../../services/api";
import { useApi } from "../../services/useApi";
import { timeAgo } from "../../utils/format";
import AccountShell from "../../components/account/AccountShell";
import PasswordField from "../../components/auth/PasswordField";

const emptyForm = { current: "", password: "", confirm: "" };

const isStrong = (p) =>
  p.length >= 8 && /[A-Za-z\u0600-\u06FF]/.test(p) && /\d/.test(p);

export default function SecurityPage() {
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const { data, reload } = useApi("/account/sessions");
  const sessions = data || [];
  const [busy, setBusy] = useState(false);

  const mismatch = form.confirm !== "" && form.password !== form.confirm;
  const valid = form.current !== "" && isStrong(form.password) && form.password === form.confirm;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    try {
      await put("/account/password", form);
      setForm(emptyForm);
      setMessage("تم تحديث كلمة المرور.");
      reload();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const endSession = async (id) => {
    try { await del(`/account/sessions/${id}`); } finally { reload(); }
  };

  const endOthers = async () => {
    try { await del("/account/sessions"); } finally { reload(); }
  };

  const metaOf = (s) => [s.ip, s.current ? "نشط الآن" : `آخر نشاط ${timeAgo(s.last_active)}`].filter(Boolean).join(" · ");

  return (
    <AccountShell
      crumb="كلمة المرور والأمان"
      title="اطمئن. أنت المتحكّم."
      subtitle="أدر كلمة مرورك والأجهزة التي تستخدم حسابك."
    >
      <form className="account-card" onSubmit={handleSubmit}>
        <h2>تغيير كلمة المرور</h2>
        <p className="account-card__sub">اختر كلمة مرور جديدة لا تستخدمها في حسابات أخرى.</p>

        <div className="account-form">
          <div className="account-row account-row--3">
            <PasswordField label="كلمة المرور الحالية" id="current" placeholder="••••••••" value={form.current} onChange={handleChange} />
            <PasswordField label="كلمة المرور الجديدة" id="password" placeholder="أدخل كلمة المرور الجديدة" value={form.password} onChange={handleChange} />
            <PasswordField
              label="تأكيد كلمة المرور"
              id="confirm"
              placeholder="أعد إدخال كلمة المرور الجديدة"
              value={form.confirm}
              onChange={handleChange}
              error={mismatch ? "كلمتا المرور غير متطابقتين" : undefined}
            />
          </div>

          <p className="account-note">استخدم 8 أحرف على الأقل، وتتضمن حروفًا وأرقامًا.</p>

          <div className="account-actions">
            <button type="submit" className="btn-primary" disabled={!valid || busy}>تحديث كلمة المرور</button>
            <span className="account-note" role="status">
              {message || (valid ? "" : "أكمل الحقول لتفعيل الزر.")}
            </span>
          </div>
        </div>
      </form>

      <section className="account-card">
        <h2>الأجهزة والجلسات</h2>
        <p className="account-card__sub">الأجهزة التي سجّلت الدخول منها حديثًا حسب النشاط.</p>

        <ul className="session-list">
          {sessions.map((s) => (
            <li key={s.id} className="session">
              <div>
                <strong>{s.device}</strong>
                <span>{metaOf(s)}</span>
              </div>
              {s.current ? (
                <span className="badge">هذا الجهاز</span>
              ) : (
                <button type="button" className="btn-secondary" onClick={() => endSession(s.id)}>
                  إنهاء الجلسة
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="account-card account-card--soft">
        <h2>جهاز لا تتعرّف عليه؟</h2>
        <div className="account-alert-row">
          <p>أنهِ الجلسات الأخرى وغيّر كلمة مرورك فورًا. سيبقى تسجيل دخولك على هذا الجهاز فقط.</p>
          <button type="button" className="btn-secondary" onClick={endOthers} disabled={sessions.length <= 1}>
            إنهاء الجلسات الأخرى
          </button>
        </div>
      </section>
    </AccountShell>
  );
}