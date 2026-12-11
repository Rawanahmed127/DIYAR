import { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/dashboard/DashboardLayout";
import PageHead from "../../components/dashboard/PageHead";
import { REPORT_STATUS, setReportStatus, useReports } from "../../data/reports";

export default function AdminReports() {
  const reports = useReports();
  const [tab, setTab] = useState("open");
  const rows = reports.filter((r) => tab === "all" || r.status === tab);
  const tabs = [["open", "المفتوحة"], ["resolved", "تم الحل"], ["dismissed", "المتجاهلة"], ["all", "الكل"]];

  return (
    <Layout role="admin">
      <PageHead title="البلاغات" subtitle="بلاغات المستخدمين عن الإعلانات" />
      <div className="row" style={{ marginBottom: 16 }}>
        {tabs.map(([k, l]) => <button key={k} className={`chip ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l} {k === "all" ? reports.length : reports.filter((r) => r.status === k).length}</button>)}
      </div>
      <section className="card">
        {!rows.length && <p className="muted">لا توجد بلاغات في هذا القسم.</p>}
        {rows.map((r) => (
          <div className="item" key={r.id}>
            <div className="grow">
              <b>{r.reason}</b>
              <small className="muted">{r.title}، {r.date}</small>
              {r.details && <small>{r.details}</small>}
            </div>
            <span className={`badge ${r.status === "open" ? "pending" : ""}`}>{REPORT_STATUS[r.status]}</span>
            <div className="row">
              {r.property && <Link className="link" to={`/property/${r.property}`}>عرض الإعلان</Link>}
              {r.status === "open" && <>
                <button className="link" onClick={() => setReportStatus(r.id, "resolved")}>تم الحل</button>
                <button className="link red" onClick={() => setReportStatus(r.id, "dismissed")}>تجاهل</button>
              </>}
              {r.status !== "open" && <button className="link" onClick={() => setReportStatus(r.id, "open")}>إعادة فتح</button>}
            </div>
          </div>
        ))}
      </section>
    </Layout>
  );
}
