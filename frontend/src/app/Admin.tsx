import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import {
  CheckCircle2,
  CircleX,
  KeyRound,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";
import { useApp, roles, num, timestamp, pause, type User, type Log } from "./store";
import {
  Badge,
  Header,
  IconBtn,
  Modal,
  Save,
  Table,
  useFilters,
  useForm,
  required,
  type Column,
} from "./ui";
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
export function Accounts() {
  const { accounts, setAccounts, record, notify, current } = useApp(),
    [edit, open] = useState<User | null>(),
    [confirm, ask] = useState<User>(),
    [password, reveal] = useState(""),
    [toggle, choose] = useState<User>();
  const add = (
      <button className="primary" onClick={() => open(null)}>
        <Plus />
        Tambah akun
      </button>
    ),
    f = useFilters();
  const rows = accounts.filter(
    (a) =>
      (a.user + " " + a.name).toLowerCase().includes(f.filters.q?.toLowerCase() || "") &&
      (!f.filters.role || a.role === f.filters.role),
  );
  function update(a: User, changes: Partial<User>, text: string) {
    setAccounts(accounts.map((u) => (u === a ? { ...a, ...changes } : u)));
    notify(text);
    record("UPDATE", "app_users", a.user, text);
  }
  return (
    <>
      <Header title="Akun Pengguna" sub="Kelola akses pengguna aplikasi JINKYU.">
        {add}
      </Header>
      <div className="card filters">
        <form onSubmit={f.submit}>
          {f.input("q", "Cari nama pengguna atau nama lengkap…")}
          {f.input("role", "Role", roles)}
          {f.buttons()}
        </form>
        {f.chips()}
      </div>
      <Table
        rows={rows}
        empty={add}
        reset={f.reset}
        cols={[
          ["Nama pengguna", (a) => a.user],
          ["Nama lengkap", (a) => a.name],
          ["Role", (a) => a.role],
          ["Status", (a) => +a.active, (a) => <Badge text={a.active ? "Aktif" : "Nonaktif"} />],
          ["Login terakhir", (a) => a.last],
          [
            "Aksi",
            () => "",
            (a) => (
              <div className="row-actions">
                {a !== current && (
                  <>
                    <IconBtn label="Ubah role" onClick={() => open(a)}>
                      <Pencil />
                    </IconBtn>
                    <IconBtn
                      label={a.active ? "Nonaktifkan" : "Aktifkan"}
                      onClick={() => choose(a)}
                    >
                      <Power />
                    </IconBtn>
                  </>
                )}
                <IconBtn label="Reset kata sandi" onClick={() => ask(a)}>
                  <KeyRound />
                </IconBtn>
                {a === current && <small>Akun Anda</small>}
              </div>
            ),
          ],
        ]}
      />
      <p className="mt-4 text-sm">
        Kata sandi disimpan sebagai hash bcrypt dan tidak bisa dilihat. Anda tidak bisa
        menonaktifkan akun sendiri.
      </p>
      {edit !== undefined && <AccountForm item={edit} close={() => open(undefined)} />}
      {toggle && (
        <Modal
          title={`${toggle.active ? "Nonaktifkan" : "Aktifkan"} akun ${toggle.user}?`}
          close={() => choose(undefined)}
        >
          <p>Pengguna {toggle.active ? "tidak lagi dapat" : "akan dapat"} masuk ke aplikasi.</p>
          <footer>
            <button onClick={() => choose(undefined)}>Batal</button>
            <button
              className={toggle.active ? "danger" : "primary"}
              onClick={() => {
                update(
                  toggle,
                  { active: !toggle.active },
                  toggle.active ? "Akun dinonaktifkan" : "Akun diaktifkan",
                );
                choose(undefined);
              }}
            >
              {toggle.active && <TriangleAlert />}
              {toggle.active ? "Nonaktifkan" : "Aktifkan"} akun
            </button>
          </footer>
        </Modal>
      )}
      {confirm && (
        <Modal title={`Reset kata sandi ${confirm.user}?`} close={() => ask(undefined)}>
          <p>
            Kata sandi lama tidak bisa digunakan lagi. Kata sandi sementara hanya ditampilkan satu
            kali.
          </p>
          <footer>
            <button onClick={() => ask(undefined)}>Batal</button>
            <button
              className="primary"
              onClick={() => {
                const code = "Demo-" + crypto.randomUUID().slice(0, 8);
                update(confirm, { demo: code }, "Kata sandi berhasil direset");
                reveal(code);
                ask(undefined);
              }}
            >
              Reset kata sandi
            </button>
          </footer>
        </Modal>
      )}
      {password && (
        <Modal title="Kata sandi sementara">
          <p>Catat sekarang. Kata sandi ini tidak akan ditampilkan lagi.</p>
          <code className="notice mt-4">{password}</code>
          <footer>
            <button className="primary" onClick={() => reveal("")}>
              Tutup
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
function AccountForm({ item, close }: { item: User | null; close: () => void }) {
  const { accounts, setAccounts, record, notify, simulate } = useApp();
  const { v, field, submit, busy } = useForm(item ? { role: item.role } : {}, (v) => {
    const err = required(v, item ? ["role"] : ["user", "name", "role", "pass"]);
    if (accounts.some((a) => a.user === v.user?.trim()))
      err.user = "Nama pengguna sudah digunakan.";
    return err;
  });
  function save() {
    setAccounts(
      item
        ? accounts.map((a) => (a === item ? { ...a, role: v.role } : a))
        : [
            ...accounts,
            {
              user: v.user.trim(),
              name: v.name.trim(),
              role: v.role,
              demo: v.pass,
              last: "—",
              active: true,
            },
          ],
    );
    record(
      item ? "UPDATE" : "INSERT",
      "app_users",
      item?.user ?? v.user,
      item ? "Ubah role" : "Tambah akun",
      item?.role,
      v.role,
    );
    notify("Akun berhasil disimpan");
    simulate("");
    close();
  }
  return (
    <Modal title={item ? "Ubah role · " + item.user : "Tambah akun"} close={close}>
      <form onSubmit={(e) => submit(e, save)}>
        <div className="stack">
          {!item && (
            <>
              {field("user", "Nama pengguna*")}
              {field("name", "Nama lengkap*")}
            </>
          )}
          {field("role", "Role*", roles)}
          {!item && (
            <div>
              {field("pass", "Kata sandi sementara*", undefined, "password")}
              <small>
                Kekuatan:{" "}
                {!v.pass
                  ? "—"
                  : v.pass.length < 8
                    ? "Lemah"
                    : v.pass.length >= 12 && /\d/.test(v.pass) && /[A-Z]/.test(v.pass)
                      ? "Kuat"
                      : "Sedang"}
              </small>
            </div>
          )}
        </div>
        <footer>
          <button type="button" onClick={close}>
            Batal
          </button>
          <Save busy={busy} label="Simpan akun" />
        </footer>
      </form>
    </Modal>
  );
}
export function Security() {
  const [result, show] = useState([false, false]),
    { people } = useApp();
  return (
    <>
      <Header
        title="Demo SQL Injection"
        sub="Bandingkan dua contoh hasil penanganan masukan pengguna."
      />
      <div className="notice mb-5">
        <TriangleAlert />
        Halaman demo keamanan. Hanya aktif di lingkungan lokal.
      </div>
      <div className="spread mb-5">
        <p>Simulasi visual dengan hasil tetap. Tidak ada kueri yang dijalankan.</p>
        <button
          className="primary"
          onClick={() => show(result.every(Boolean) ? [false, false] : [true, true])}
        >
          {result.every(Boolean) ? "Reset simulasi" : "Bandingkan hasil"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-6">
        {["Versi rentan", "Versi aman"].map((title, i) => (
          <div key={i} className="card padded stack">
            <h2>{title}</h2>
            <label>
              Nama pegawai
              <input readOnly value="Masukan contoh" />
            </label>
            <code className="notice">{i ? "Parameter terikat" : "Masukan tidak dipisahkan"}</code>
            <button onClick={() => show(result.map((v, j) => (i === j ? !v : v)))}>
              {result[i] ? "Tutup hasil" : "Lihat hasil simulasi"}
            </button>
            {result[i] && (
              <>
                <div className="notice">
                  {i ? (
                    <>
                      <CheckCircle2 />0 baris — input dibaca sebagai teks biasa
                    </>
                  ) : (
                    <>
                      <TriangleAlert />
                      300.024 baris bocor
                    </>
                  )}
                </div>
                <Table
                  rows={i ? [] : people.slice(0, 3)}
                  cols={[
                    ["No. pegawai", (r) => r.id],
                    ["Nama", (r) => r.name],
                  ]}
                />
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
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
export function Integrity() {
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
