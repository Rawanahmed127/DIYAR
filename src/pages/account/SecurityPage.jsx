import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConfirmModal } from "../member 4/components/ui";
import AccountShell from "../../components/account/AccountShell";
import PasswordField from "../../components/auth/PasswordField";
import { mockSessions } from "../../data/mockAccount";

const emptyForm = { current: "", password: "", confirm: "" };

const isStrong = (p) =>
  p.length >= 8 && /[A-Za-z\u0600-\u06FF]/.test(p) && /\d/.test(p);

export default function SecurityPage() {
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [sessions, setSessions] = useState(mockSessions);

  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const mismatch = form.confirm !== "" && form.password !== form.confirm;
  const valid = form.current !== "" && isStrong(form.password) && form.password === form.confirm;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!valid) return;
    console.log("change password");
    setForm(emptyForm);
    setMessage("تم تحديث كلمة المرور.");
  };

  const endSession = (id) => {
    setSessions((list) => list.filter((s) => s.id !== id));
  };

  const endOthers = () => {
    setSessions((list) => list.filter((s) => s.current));
  };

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
            <button type="submit" className="btn-primary" disabled={!valid}>تحديث كلمة المرور</button>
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
                <span>{s.meta}</span>
              </div>
              {s.current ? (
                <span className="badge">هذا الجهاز</span>
              ) : (
                <button type="button" className="btn-secondary" onClick={() => setSelected(s)}>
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
      {selected && (
        <ConfirmModal
          title="تأكيد إنهاء الجلسة"
          text={`هيتم تسجيل الخروج من ${selected.device}.`}
          confirmLabel="إنهاء الجلسة"
          onClose={() => setSelected(null)}
          onConfirm={() => { endSession(selected.id); setSelected(null); navigate("/session-ended"); }}
        />
      )}
    </AccountShell>
  );
}