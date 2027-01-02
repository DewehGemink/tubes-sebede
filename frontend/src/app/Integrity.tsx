import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { CheckCircle2, CircleX, RefreshCw } from "lucide-react";
import { useApp, num, pause } from "./store";
import { Header, Modal, Table, type Column } from "./ui";

const tables = [
  "employees",
  "departments",
  "dept_emp",
  "dept_manager",
  "titles",
  "salaries",
  "pay_slips",
  "app_users",
  "audit_log",
];
export default function Integrity() {
  const { baseline, setBaseline, audit, accounts, depts, people, notify } = useApp(),
    [params, setParams] = useSearchParams(),
    [busy, wait] = useState(false),
    [time, setTime] = useState("16 Des 2026 09:00"),
    [confirm, ask] = useState(false);
  const mismatch = params.has("beda");
  const counts = [
    300024 + people.length - 405,
    depts.length,
    331603,
    24,
    443308,
    2844047,
    1203450,
    accounts.length,
    8214 + audit.length,
  ];
  const values = tables.map((table, i) =>
    String(2371892376 + i * 21368449 + counts[i] + audit.filter((a) => a.table === table).length),
  );
  const [snapshot, save] = useState({ counts, values });
  const base = mismatch ? { values: snapshot.values, time: "16 Des 2026 09:00" } : baseline;
  const rows = tables.map((name, i) => ({
    name,
    count: snapshot.counts[i],
    value: mismatch && [0, 5].includes(i) ? String(+snapshot.values[i] + 25) : snapshot.values[i],
    ref: base?.values[i] ?? "",
  }));
  const different = rows.filter((r) => r.value !== r.ref).length;
  useEffect(() => {
    if (mismatch) setTime("16 Des 2026 10:20");
  }, [mismatch]);
  async function check() {
    wait(true);
    await pause(1200);
    save({ counts, values });
    setTime("16 Des 2026 11:" + String(new Date().getMinutes()).padStart(2, "0"));
    setParams({});
    wait(false);
    notify("Pemeriksaan selesai");
  }
  const cols: Column<(typeof rows)[number]>[] = [
    ["Nama tabel", (r) => r.name],
    ["Jumlah baris", (r) => r.count, (r) => num(r.count), true],
    ["Checksum", (r) => r.value, (r) => <code>{r.value}</code>, true],
    ["Waktu cek", () => time],
  ];
  if (base)
    cols.push(
      ["Acuan", (r) => r.ref, (r) => <code>{r.ref}</code>, true],
      [
        "Cocok?",
        (r) => +(r.ref === r.value),
        (r) =>
          r.ref === r.value ? (
            <span className="actions">
              <CheckCircle2 />
              Cocok
            </span>
          ) : (
            <b className="actions">
              <CircleX />
              Berbeda
            </b>
          ),
      ],
    );
  return (
    <>
      <Header title="Integritas Data" sub="Bandingkan isi tabel sebelum dan sesudah pemulihan.">
        <button disabled={busy} onClick={() => ask(true)}>
          Simpan sebagai titik acuan
        </button>
        <button className="primary" disabled={busy} onClick={check}>
          <RefreshCw className={busy ? "animate-spin" : ""} />
          {busy ? "Memeriksa…" : "Cek sekarang"}
        </button>
      </Header>
      <div className="notice mb-5">
        {base ? (
          different ? (
            <>
              <CircleX />
              {different} tabel berbeda dari titik acuan {base.time}
            </>
          ) : (
            <>
              <CheckCircle2 />9 dari 9 tabel cocok dengan titik acuan {base.time}
            </>
          )
        ) : (
          "Belum ada titik acuan. Simpan hasil pemeriksaan untuk perbandingan berikutnya."
        )}
      </div>
      <Table rows={rows} cols={cols} loading={busy} />
      {confirm && (
        <Modal title="Simpan sebagai titik acuan?" close={() => ask(false)}>
          <p>Hasil pemeriksaan {time} akan menjadi acuan baru dan menggantikan acuan sebelumnya.</p>
          <footer>
            <button onClick={() => ask(false)}>Batal</button>
            <button
              className="primary"
              onClick={() => {
                const next = rows.map((r) => r.value);
                setBaseline({ time, values: next });
                save({ ...snapshot, values: next });
                setParams({});
                ask(false);
                notify("Titik acuan berhasil disimpan");
              }}
            >
              Simpan titik acuan
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
