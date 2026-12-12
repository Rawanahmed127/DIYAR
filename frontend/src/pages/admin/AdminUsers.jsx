import { useState } from "react";
import Layout from "../../components/dashboard/DashboardLayout";
import PageHead from "../../components/dashboard/PageHead";
import Modal from "../../components/dashboard/Modal";
import { adminChanged, shortDate } from "../../services/listings";
import { del, patch } from "../../services/api";
import { useApi } from "../../services/useApi";

const STATUS_LABEL = { active: "نشط", suspended: "موقوف", pending: "بانتظار الموافقة" };
const ROLE_LABEL = { buyer: "مشتري", owner: "بائع", admin: "أدمن" };

export default function AdminUsers() {
  const { data, loading, error, reload } = useApi("/admin/users");
  const users = (data || []).filter((u) => u.role !== "admin");
  const [failed, setFailed] = useState("");
  const act = async (fn) => {
    setFailed("");
    try { await fn(); reload(); adminChanged(); } catch (e) { setFailed(e.message); }
  };
  const setUserStatus = (id, status) => act(() => patch(`/admin/users/${id}/status`, { status }));
  const removeUser = (id) => act(() => del(`/admin/users/${id}`));
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [target, setTarget] = useState(null);

  const match = {
    all: () => true,
    buyer: (u) => u.role === "buyer",
    owner: (u) => u.role === "owner",
    suspended: (u) => u.status === "suspended",
  };
  const rows = users.filter((u) => match[tab](u) && `${u.name} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));
  const tabs = [["all", "الكل"], ["buyer", "المشترون"], ["owner", "البائعون"], ["suspended", "الموقوفون"]];

  return (
    <Layout role="admin">
      <PageHead title="المستخدمون" subtitle="إدارة حسابات المشترين والبائعين" />
      <div className="row" style={{ marginBottom: 16 }}>
        {tabs.map(([k, l]) => <button key={k} className={`chip ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l} {users.filter(match[k]).length}</button>)}
        <input className="grow" style={{ maxWidth: 320, marginInlineStart: "auto" }} type="search" placeholder="ابحث بالاسم أو الإيميل" aria-label="بحث" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {(failed || error) && <p className="note bad" role="alert">{failed || error.message}</p>}
      <section className="card">
        {!loading && !rows.length && <p className="muted">لا توجد حسابات مطابقة.</p>}
        {rows.map((u) => (
          <div className="item" key={u.id}>
            <i className="avatar">{u.name[0]}</i>
            <div className="grow"><b>{u.name}</b><small className="muted">{u.email}</small></div>
            <span className="badge">{ROLE_LABEL[u.role]}</span>
            <span className={`badge ${u.status === "active" ? "" : u.status === "pending" ? "pending" : "rejected"}`}>{STATUS_LABEL[u.status]}</span>
            <small className="muted">انضم {shortDate(u.joined)}</small>
            <div className="row">
              {u.status === "active" && <button className="link" onClick={() => setTarget({ u, act: "suspend" })}>إيقاف</button>}
              {u.status === "suspended" && <button className="link" onClick={() => setUserStatus(u.id, "active")}>تفعيل</button>}
              {u.status === "pending" && <button className="link" onClick={() => setUserStatus(u.id, "active")}>قبول</button>}
              <button className="link red" onClick={() => setTarget({ u, act: "delete" })}>حذف</button>
            </div>
          </div>
        ))}
      </section>

      {target && (
        <Modal title={target.act === "delete" ? "حذف الحساب؟" : "إيقاف الحساب؟"} onClose={() => setTarget(null)}>
          <div className="card soft"><b>{target.u.name}</b><p className="muted">{target.u.email}</p></div>
          <p className="muted">{target.act === "delete" ? "سيُحذف الحساب نهائيًا ولا يمكن التراجع." : "لن يتمكن صاحب الحساب من الدخول حتى تعيد تفعيله."}</p>
          <div className="row">
            <button className="btn danger grow" onClick={() => { target.act === "delete" ? removeUser(target.u.id) : setUserStatus(target.u.id, "suspended"); setTarget(null); }}>
              {target.act === "delete" ? "تأكيد الحذف" : "تأكيد الإيقاف"}
            </button>
            <button className="btn ghost" onClick={() => setTarget(null)}>إلغاء</button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
