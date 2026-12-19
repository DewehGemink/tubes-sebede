import { useState } from "react";
import { Link, useParams, useNavigate, useBlocker } from "react-router";
import {
  Eye,
  EyeOff,
  Plus,
  Pencil,
  Trash2,
  TriangleAlert,
  TrendingUp,
  LockKeyhole,
} from "lucide-react";
import { date, dayBefore, jobs, num, usd, useApp, type Employee, type Dept } from "./store";
import {
  Badge,
  Header,
  IconBtn,
  Modal,
  Save,
  Table,
  Tabs,
  required,
  useFilters,
  useForm,
  type Values,
} from "./ui";
import { SystemPage } from "./Shell";
import { LineChart } from "./Home";
import { EmployeeSlips } from "./Payroll";
const active = (r: Employee) => (r.active ? "Aktif" : "Tidak aktif");
const deptOptions = (list: Dept[]) => Object.fromEntries(list.map((d) => [d.code, d.name]));
function DeleteEmployee({
  r,
  close,
  detail = false,
}: {
  r: Employee;
  close: () => void;
  detail?: boolean;
}) {
  const { setPeople, notify, setDepts, record } = useApp(),
    [value, enter] = useState(""),
    navigate = useNavigate();
  function remove() {
    setPeople((p) => p.filter((x) => x.id !== r.id));
    if (r.active)
      setDepts((ds) => ds.map((d) => (d.code === r.dept ? { ...d, count: d.count - 1 } : d)));
    record("DELETE", "employees", r.id, "Menghapus pegawai", r.name, "—");
    notify(`Pegawai ${r.id} berhasil dihapus`);
    close();
    if (detail) navigate("/pegawai");
  }
  return (
    <Modal title={`Hapus pegawai ${r.name} (${r.id})?`} close={close}>
      <p>
        Semua riwayat jabatan, gaji, departemen, dan slip gaji pegawai ini ikut terhapus. Tindakan
        ini tidak bisa dibatalkan.
      </p>
      <label className="mt-5">
        Ketik {r.id} untuk melanjutkan
        <input value={value} onChange={(e) => enter(e.target.value)} />
      </label>
      <footer>
        <button onClick={close}>Batal</button>
        <button className="danger" disabled={value !== String(r.id)} onClick={remove}>
          <TriangleAlert />
          Hapus pegawai
        </button>
      </footer>
    </Modal>
  );
}
export default function Employees() {
  const { people, depts, admin, deptName } = useApp(),
    [del, remove] = useState<Employee>(),
    navigate = useNavigate();
  const f = useFilters({ status: "Aktif" }),
    { q, dept, job, status, gender } = f.filters;
  const rows = people.filter(
    (p) =>
      (!q || `${p.id} ${p.name}`.toLowerCase().includes(q.trim().toLowerCase())) &&
      (!dept || dept === p.dept) &&
      (!job || job === p.job) &&
      (!gender || p.gender === gender) &&
      (!status || active(p) === status),
  );
  const detail = (p: Employee) => navigate("/pegawai/" + p.id);
  const add = (
    <Link className="button primary" to="/pegawai/tambah">
      <Plus />
      Tambah pegawai
    </Link>
  );
  return (
    <>
      <Header title="Pegawai" sub="Data pegawai perusahaan. Cari berdasarkan nomor atau nama.">
        {add}
      </Header>
      <div className="card filters">
        <form onSubmit={f.submit}>
          {f.input("q", "Cari nomor pegawai atau nama…")}
          {f.input("dept", "Departemen", deptOptions(depts))}
          {f.input("job", "Jabatan", jobs)}
          {f.input("status", "Status", ["Aktif", "Tidak aktif"])}
          {f.input("gender", "Jenis kelamin", ["L", "P"])}
          {f.buttons()}
        </form>
        {f.chips(deptOptions(depts))}
      </div>
      <Table
        key={JSON.stringify(f.filters)}
        rows={rows}
        click={detail}
        paged
        query
        reset={f.reset}
        empty={add}
        cols={[
          ["No. pegawai", (p) => p.id],
          ["Nama lengkap", (p) => p.name, (p) => <b>{p.name}</b>],
          ["JK", (p) => p.gender],
          ["Departemen", (p) => deptName(p.dept)],
          ["Jabatan", (p) => p.job],
          ["Tanggal masuk", (p) => p.start, (p) => date(p.start)],
          ["Gaji pokok", (p) => p.salary, (p) => usd(p.salary), true],
          ["Status", active, (p) => <Badge text={active(p)} />],
          [
            "Aksi",
            () => "",
            (p) => (
              <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                <IconBtn label="Lihat" onClick={() => detail(p)}>
                  <Eye />
                </IconBtn>
                <IconBtn label="Ubah" onClick={() => navigate(`/pegawai/${p.id}/ubah`)}>
                  <Pencil />
                </IconBtn>
                {admin && (
                  <IconBtn label="Hapus" onClick={() => remove(p)}>
                    <Trash2 />
                  </IconBtn>
                )}
              </div>
            ),
          ],
        ]}
      />
      {del && <DeleteEmployee r={del} close={() => remove(undefined)} />}
    </>
  );
}
function Sensitive({ label, value, id }: { label: string; value: string; id: number }) {
  const [open, show] = useState(false),
    { record } = useApp();
  return (
    <div>
      <dt>{label}</dt>
      <dd className="actions">
        {!value
          ? "—"
          : open
            ? value
            : `${value.slice(0, 4)} •••• ${value.length === 16 ? "•••• " : ""}${value.slice(-4)}`}
        {value && (
          <button
            onClick={() => {
              if (!open)
                record(
                  "LIHAT DATA SENSITIF",
                  "employees",
                  id,
                  "Membuka " + label,
                  "Tersamar",
                  "Ditampilkan",
                );
              show(!open);
            }}
          >
            {open ? <EyeOff /> : <Eye />}
            {open ? "Sembunyikan" : "Tampilkan"}
          </button>
        )}
      </dd>
    </div>
  );
}
export function Profile() {
  const { people, deptName, admin } = useApp(),
    { id } = useParams(),
    [tab, change] = useState(0),
    [del, remove] = useState(false),
    r = people.find((p) => p.id === Number(id));
  if (!r) return <SystemPage />;
  const pay = [...r.pay].reverse();
  return (
    <>
      <Header
        title={
          <span className="actions">
            {r.name}
            <Badge text={active(r)} />
          </span>
        }
        sub={`No. ${id} · ${deptName(r.dept)} · ${r.job} · ${usd(r.salary)}`}
      >
        {admin && (
          <button className="danger" onClick={() => remove(true)}>
            <Trash2 />
            Hapus
          </button>
        )}
        <Link className="button" to="ubah">
          <Pencil />
          Ubah data
        </Link>
        {r.active && (
          <Link className="button primary" to={"/promosi?pegawai=" + id}>
            <TrendingUp />
            Proses promosi
          </Link>
        )}
      </Header>
      <Tabs
        list={["Profil", "Riwayat jabatan", "Riwayat gaji", "Riwayat departemen", "Slip gaji"]}
        tab={tab}
        change={change}
      />
      {tab === 0 && (
        <div className="card padded stack">
          <h2>Data pribadi</h2>
          <dl className="info-grid">
            {[
              ["Nomor pegawai", id],
              ["Nama depan", r.name.split(" ")[0]],
              ["Nama belakang", r.name.split(" ").slice(1).join(" ")],
              ["Jenis kelamin", r.gender === "L" ? "Laki-laki" : "Perempuan"],
              ["Tanggal lahir", date(r.birth)],
              ["Tanggal masuk", date(r.start)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <Sensitive label="NIK" value={r.nik} id={r.id} />
            <Sensitive label="No. HP" value={r.phone} id={r.id} />
          </dl>
          <div className="notice">
            <LockKeyhole />
            Terenkripsi AES di basis data. Membuka data ini dicatat di audit log.
          </div>
        </div>
      )}
      {tab === 1 && (
        <div className="card padded">
          {r.titles.map((t, i) => (
            <div className="timeline" key={i}>
              <h3>{t.value}</h3>
              <p>
                {date(t.from)} –{" "}
                {i ? date(dayBefore(r.titles[i - 1].from)) : r.active ? "Saat ini" : "31 Jul 2002"}
              </p>
            </div>
          ))}
        </div>
      )}
      {tab === 2 && (
        <div className="stack">
          <div className="card padded">
            <h2>Gaji pokok tahunan (USD)</h2>
            <LineChart
              values={pay.map((s) => s.value)}
              labels={pay.map((s) => (pay.length > 5 ? s.from.slice(0, 4) : date(s.from)))}
            />
          </div>
          <Table
            rows={r.pay.map((p, i) => ({
              ...p,
              end: i ? date(dayBefore(r.pay[i - 1].from)) : r.active ? "Saat ini" : "31 Jul 2002",
              prev: r.pay[i + 1]?.value,
            }))}
            cols={[
              ["Gaji pokok", (s) => s.value, (s) => usd(s.value), true],
              ["Dari", (s) => s.from, (s) => date(s.from)],
              ["Sampai", (s) => s.end],
              [
                "Perubahan",
                (s) =>
                  s.prev
                    ? `+${usd(s.value - s.prev)} (+${((s.value / s.prev - 1) * 100).toFixed(1).replace(".", ",")}%)`
                    : "—",
                undefined,
                true,
              ],
            ]}
          />
        </div>
      )}
      {tab === 3 && (
        <Table
          rows={[r]}
          cols={[
            ["Departemen", (p) => deptName(p.dept)],
            ["Dari", (p) => date(p.start)],
            ["Sampai", (p) => (p.active ? "Saat ini" : "31 Jul 2002")],
          ]}
        />
      )}
      {tab === 4 && <EmployeeSlips employee={r} />}
      {del && <DeleteEmployee detail r={r} close={() => remove(false)} />}
    </>
  );
}
export function EmployeeForm() {
  const { people, setPeople, depts, setDepts, record, notify, nextId, setNextId } = useApp(),
    { id } = useParams(),
    navigate = useNavigate(),
    r = people.find((p) => p.id === Number(id));
  const initial: Values = r
    ? {
        id: String(id),
        first: r.name.split(" ")[0],
        last: r.name.split(" ").slice(1).join(" "),
        gender: r.gender,
        birth: r.birth,
        start: r.start,
      }
    : {};
  const validate = (v: Values) => {
    const err = required(v, [
      "first",
      "last",
      "birth",
      "gender",
      ...(!r ? ["nik", "start", "dept", "job", "salary"] : []),
    ]);
    if (v.first?.length > 14) err.first = "Maksimal 14 karakter.";
    if (v.last?.length > 16) err.last = "Maksimal 16 karakter.";
    if (v.nik && !/^\d{16}$/.test(v.nik)) err.nik = "NIK harus terdiri dari 16 digit angka.";
    if (v.phone && !/^08\d{8,11}$/.test(v.phone))
      err.phone = "Gunakan format 08xx, 10 sampai 13 digit.";
    if (
      v.start &&
      v.birth &&
      Number(v.start.replaceAll("-", "")) - Number(v.birth.replaceAll("-", "")) < 170000
    )
      err.birth = "Usia minimal 17 tahun saat tanggal masuk.";
    if (v.salary && (!Number.isInteger(+v.salary) || +v.salary < 38000))
      err.salary = "Gaji minimal USD 38.000.";
    return err;
  };
  const { v, field, setField, busy, submit, touched, errors } = useForm(initial, validate);
  const blocker = useBlocker(!busy && JSON.stringify(v) !== JSON.stringify(initial));
  if (id && !r) return <SystemPage />;
  function save() {
    const name = v.first.trim() + " " + v.last.trim(),
      data = {
        name,
        gender: v.gender,
        birth: v.birth,
        nik: v.nik || r?.nik || "",
        phone: v.phone || r?.phone || "",
      };
    const item: Employee = r
      ? { ...r, ...data }
      : {
          ...data,
          id: nextId,
          start: v.start,
          salary: +v.salary,
          active: true,
          job: v.job,
          dept: v.dept,
          pay: [{ from: v.start, value: +v.salary }],
          titles: [{ from: v.start, value: v.job }],
        };
    if (!r) {
      setNextId(nextId + 1);
      setDepts(depts.map((d) => (d.code === v.dept ? { ...d, count: d.count + 1 } : d)));
    }
    setPeople(r ? people.map((p) => (p.id === r.id ? item : p)) : [item, ...people]);
    record(
      r ? "UPDATE" : "INSERT",
      "employees",
      item.id,
      (r ? "Mengubah pegawai: " : "Pegawai baru: ") + item.name,
      r?.name,
      item.name,
    );
    notify(`Pegawai ${item.id} berhasil disimpan`);
    navigate("/pegawai/" + item.id, { replace: true });
  }
  const back = () => navigate(r ? "/pegawai/" + id : "/pegawai");
  return (
    <>
      <Header
        title={r ? "Ubah pegawai" : "Tambah pegawai"}
        sub={
          r
            ? "Ubah data pribadi. Gunakan promosi untuk mengubah penempatan."
            : "Lengkapi data pribadi dan penempatan awal pegawai."
        }
      />
      <form noValidate onSubmit={(e) => submit(e, save)}>
        <div className="grid grid-cols-2 gap-6 items-start">
          <div className="card padded stack">
            <h2>Data pribadi</h2>
            {r && field("id", "Nomor pegawai", undefined, "text", true)}
            <div className="grid grid-cols-2 gap-4">
              {field("first", "Nama depan*")}
              {field("last", "Nama belakang*")}
            </div>
            <fieldset>
              <legend>Jenis kelamin*</legend>
              <div className="actions mt-2">
                {["L", "P"].map((g) => (
                  <label key={g} className="radio">
                    <input
                      type="radio"
                      name="gender"
                      checked={v.gender === g}
                      onChange={() => setField("gender", g)}
                    />
                    {g === "L" ? "Laki-laki (L)" : "Perempuan (P)"}
                  </label>
                ))}
              </div>
              {touched.gender && errors.gender && (
                <strong className="form-error">
                  <TriangleAlert />
                  {errors.gender}
                </strong>
              )}
            </fieldset>
            {field("birth", "Tanggal lahir*", undefined, "date")}
            <div className="notice">
              <LockKeyhole />
              NIK dan No. HP disimpan terenkripsi.
            </div>
            {field("nik", r ? "NIK baru (kosongkan bila tetap)" : "NIK*")}
            {field("phone", r ? "No. HP baru (kosongkan bila tetap)" : "No. HP")}
          </div>
          {!r && (
            <div className="card padded stack">
              <h2>Penempatan awal</h2>
              {field("start", "Tanggal masuk*", undefined, "date")}
              {field("dept", "Departemen*", deptOptions(depts))}
              {field("job", "Jabatan*", jobs)}
              {field("salary", "Gaji pokok tahunan (USD)*", undefined, "number")}
            </div>
          )}
        </div>
        <div className="sticky-footer">
          <button disabled={busy} type="button" onClick={back}>
            Batal
          </button>
          <Save label="Simpan pegawai" busy={busy} />
        </div>
      </form>
      {blocker.state === "blocked" && (
        <Modal title="Buang perubahan?" close={blocker.reset}>
          <p>Data yang belum disimpan akan hilang.</p>
          <footer>
            <button onClick={blocker.reset}>Batal</button>
            <button className="danger" onClick={blocker.proceed}>
              <TriangleAlert />
              Buang perubahan
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
export function Departments() {
  const { depts, admin, setDepts, record, notify } = useApp(),
    [edit, open] = useState<Dept | null>(),
    [del, remove] = useState<Dept>();
  const f = useFilters(),
    add = (
      <button className="primary" onClick={() => open(null)}>
        <Plus />
        Tambah departemen
      </button>
    );
  return (
    <>
      <Header title="Departemen" sub="Kelola departemen, manajer, dan jumlah pegawai aktif.">
        {add}
      </Header>
      <div className="card filters">
        <form onSubmit={f.submit}>
          {f.input("q", "Cari kode atau nama departemen…")}
          {f.buttons()}
        </form>
        {f.chips()}
      </div>
      <Table
        rows={depts.filter((d) =>
          (d.code + " " + d.name).toLowerCase().includes(f.filters.q?.toLowerCase() || ""),
        )}
        reset={f.reset}
        empty={add}
        click={open}
        cols={[
          ["Kode", (d) => d.code],
          ["Nama departemen", (d) => d.name],
          ["Manajer saat ini", (d) => d.manager],
          ["Jumlah pegawai aktif", (d) => d.count, (d) => num(d.count), true],
          [
            "Aksi",
            () => "",
            (d) => (
              <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                <IconBtn label="Ubah" onClick={() => open(d)}>
                  <Pencil />
                </IconBtn>
                {admin && (
                  <IconBtn label="Hapus" onClick={() => remove(d)}>
                    <Trash2 />
                  </IconBtn>
                )}
              </div>
            ),
          ],
        ]}
      />
      {edit !== undefined && <DeptModal item={edit} close={() => open(undefined)} />}
      {del && (
        <Modal
          title={del.count ? "Departemen tidak dapat dihapus" : `Hapus departemen ${del.name}?`}
        >
          {del.count ? (
            <>
              <p>
                Departemen ini masih punya {num(del.count)} pegawai aktif. Pindahkan pegawai
                terlebih dahulu.
              </p>
              <footer>
                <button className="primary" onClick={() => remove(undefined)}>
                  Mengerti
                </button>
              </footer>
            </>
          ) : (
            <>
              <p>Departemen ini akan dihapus dari daftar penempatan.</p>
              <footer>
                <button onClick={() => remove(undefined)}>Batal</button>
                <button
                  className="danger"
                  onClick={() => {
                    setDepts(depts.filter((d) => d !== del));
                    record(
                      "DELETE",
                      "departments",
                      del.code,
                      "Menghapus departemen",
                      del.name,
                      "—",
                    );
                    notify("Departemen berhasil dihapus");
                    remove(undefined);
                  }}
                >
                  <TriangleAlert />
                  Hapus departemen
                </button>
              </footer>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
function DeptModal({ item, close }: { item: Dept | null; close: () => void }) {
  const { depts, setDepts, notify, record, simulate } = useApp();
  const { v, field, busy, submit } = useForm(
    item ? { code: item.code, name: item.name } : {},
    (v) => {
      const err = required(v, ["code", "name"]);
      if (v.code && !/^d\d{3}$/.test(v.code)) err.code = "Format kode: d diikuti 3 angka.";
      if (depts.some((d) => d !== item && d.code === v.code)) err.code = "Kode sudah digunakan.";
      if (v.name?.length > 40) err.name = "Maksimal 40 karakter.";
      if (depts.some((d) => d !== item && d.name.toLowerCase() === v.name?.trim().toLowerCase()))
        err.name = "Nama sudah digunakan.";
      return err;
    },
  );
  function save() {
    const data = {
      code: v.code,
      name: v.name.trim(),
      manager: item?.manager ?? "—",
      count: item?.count ?? 0,
    };
    setDepts(item ? depts.map((d) => (d === item ? data : d)) : [...depts, data]);
    record(
      item ? "UPDATE" : "INSERT",
      "departments",
      data.code,
      "Menyimpan departemen",
      item?.name,
      data.name,
    );
    notify("Departemen berhasil disimpan");
    simulate("");
    close();
  }
  return (
    <Modal title={item ? "Ubah departemen" : "Tambah departemen"} close={close}>
      <form onSubmit={(e) => submit(e, save)}>
        <div className="stack">
          {field("code", "Kode*", undefined, "text", !!item)}
          {field("name", "Nama departemen*")}
        </div>
        <footer>
          <button type="button" onClick={close}>
            Batal
          </button>
          <Save label="Simpan departemen" busy={busy} />
        </footer>
      </form>
    </Modal>
  );
}
