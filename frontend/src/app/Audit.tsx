import { useState } from "react";
import { useSearchParams } from "react-router";
import { useApp, timestamp, type Log } from "./store";
import { Header, Modal, Table, useFilters } from "./ui";

export default function Audit() {
  const { audit } = useApp(),
    [params] = useSearchParams(),
    [detail, show] = useState<Log | undefined>(
      params.has("detail") ? audit[Number(params.get("detail"))] : undefined,
    );
  const f = useFilters(),
    { start, end, user, table, action } = f.filters;
  const rows = audit.filter(
    (r) =>
      (!start || r.time >= start) &&
      (!end || r.time <= end + ":59") &&
      (!user || r.user === user) &&
      (!table || r.table === table) &&
      (!action || r.action === action),
  );
  return (
    <>
      <Header title="Audit Log" sub="Catatan otomatis setiap perubahan data penting." />
      <div className="card filters">
        <form onSubmit={f.submit}>
          {f.input("start", "Dari waktu", undefined, "datetime-local")}
          {f.input("end", "Sampai waktu", undefined, "datetime-local")}
          {f.input("user", "Pengguna", [...new Set(audit.map((a) => a.user))])}
          {f.input("table", "Tabel", [
            "employees",
            "salaries",
            "titles",
            "departments",
            "app_users",
          ])}
          {f.input("action", "Aksi", ["INSERT", "UPDATE", "DELETE", "LIHAT DATA SENSITIF"])}
          {f.buttons()}
        </form>
        {f.chips()}
      </div>
      <Table
        paged
        key={JSON.stringify(f.filters)}
        click={show}
        reset={f.reset}
        rows={rows}
        cols={[
          ["Waktu", (r) => r.time, (r) => timestamp(r.time)],
          ["Pengguna", (r) => r.user],
          ["Role", (r) => r.role],
          ["Aksi", (r) => r.action, (r) => <span className="audit-label">{r.action}</span>],
          ["Tabel", (r) => r.table],
          ["ID data", (r) => r.id],
          ["Ringkasan", (r) => r.summary],
        ]}
      />
      {detail && (
        <Modal title="Detail audit log" close={() => show(undefined)}>
          <div className="stack">
            <p>
              {timestamp(detail.time)} · {detail.user} · {detail.role}
            </p>
            <h3>
              {detail.action} · {detail.table} · {detail.id}
            </h3>
            <p>{detail.summary}</p>
            <div className="grid grid-cols-2 gap-4">
              {["Nilai lama", "Nilai baru"].map((s, i) => (
                <div className="border-l-4 pl-3" key={s}>
                  <p>{s}</p>
                  <b>{i ? detail.next : detail.old}</b>
                </div>
              ))}
            </div>
          </div>
          <footer>
            <button onClick={() => show(undefined)}>Tutup</button>
          </footer>
        </Modal>
      )}
    </>
  );
}
