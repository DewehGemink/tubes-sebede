import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, CircleCheck, CircleX, Info, LoaderCircle, Search } from "lucide-react";
import { jobs, date, dayBefore, usd, useApp, pause } from "./store";
import { Header, required, useForm } from "./ui";
const types = ["Promosi jabatan dan kenaikan gaji", "Kenaikan gaji saja", "Pindah jabatan saja"];
export default function Promotion() {
  const [params] = useSearchParams();
  return (
    <Wizard
      key={params.toString()}
      id={Number(params.get("pegawai"))}
      failed={params.has("gagal")}
    />
  );
}
function Wizard({ id, failed }: { id: number; failed: boolean }) {
  const { people, deptName, setPeople, record, audit } = useApp();
  const [person, select] = useState(people.find((p) => p.active && p.id === (failed ? 10001 : id))),
    [query, search] = useState(""),
    [step, go] = useState(failed ? 5 : person ? 2 : 1),
    [saving, wait] = useState(false),
    [tx, ref] = useState(0);
  const { v, set, field, submit, setField } = useForm(
    failed
      ? { type: types[0], job: "Technique Leader", salary: "93158", from: "2002-09-01" }
      : { type: types[0] },
    (v) => {
      const err = required(v, ["from"]);
      if (!person) return err;
      if (v.type !== types[1] && (!v.job || v.job === person.job))
        err.job = "Pilih jabatan yang berbeda.";
      if (v.type !== types[2] && (!Number.isInteger(+v.salary) || +v.salary <= person.salary))
        err.salary = "Gaji baru harus lebih tinggi dari gaji saat ini.";
      if (v.from && v.from < [person.titles[0].from, person.pay[0].from].sort().at(-1)!)
        err.from = "Tanggal tidak boleh lebih awal dari gaji atau jabatan saat ini.";
      if (v.note?.length > 200) err.note = "Maksimal 200 karakter.";
      return err;
    },
  );
  const matches = people
    .filter(
      (p) => p.active && `${p.id} ${p.name}`.toLowerCase().includes(query.toLowerCase().trim()),
    )
    .slice(0, 8);
  const title = v.type !== types[1],
    pay = v.type !== types[2],
    what = title && pay ? "Gaji dan jabatan" : title ? "Jabatan" : "Gaji";
  async function process() {
    if (!person) return;
    wait(true);
    await pause(700);
    wait(false);
    const updated = { ...person };
    if (title) {
      updated.job = v.job;
      updated.titles = [{ value: v.job, from: v.from }, ...person.titles];
      record("INSERT", "titles", person.id, "Jabatan baru: " + v.job, person.job, v.job);
    }
    if (pay) {
      updated.salary = +v.salary;
      updated.pay = [{ value: +v.salary, from: v.from }, ...person.pay];
      record(
        "UPDATE",
        "salaries",
        person.id,
        `Gaji ${usd(person.salary)} → ${usd(+v.salary)}`,
        usd(person.salary),
        usd(+v.salary),
      );
    }
    setPeople(people.map((p) => (p.id === person.id ? updated : p)));
    ref(100000 + audit.length);
    go(4);
  }
  const summary = person && (
    <>
      <h3>
        {person.name} · {person.id} · {deptName(person.dept)}
      </h3>
      <table className="comparison">
        <thead>
          <tr>
            <th>Perubahan</th>
            <th>Sebelum</th>
            <th>Sesudah</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Jabatan</td>
            <td>{person.job}</td>
            <td>{title ? v.job : person.job}</td>
          </tr>
          <tr>
            <td>Gaji pokok</td>
            <td>{usd(person.salary)}</td>
            <td>{usd(pay ? +v.salary : person.salary)}</td>
          </tr>
        </tbody>
      </table>
    </>
  );
  return (
    <>
      <Header
        title="Promosi & Kenaikan Gaji"
        sub="Proses perubahan jabatan dan gaji pokok pegawai aktif."
      />
      <div className="wizard card padded stack">
        {step < 4 && (
          <div className="steps">
            {["Pilih pegawai", "Isi perubahan", "Tinjau & proses"].map((s, i) => (
              <span key={s} className={step >= i + 1 ? "current" : ""}>
                <b>{i + 1}</b>
                {s}
              </span>
            ))}
          </div>
        )}
        {step === 1 && (
          <>
            <h2>Pilih pegawai</h2>
            <div className="search">
              <Search />
              <input
                aria-label="Pilih pegawai"
                placeholder="Cari nomor atau nama pegawai aktif…"
                value={query}
                onChange={(e) => {
                  select(undefined);
                  search(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && matches.length && query) {
                    select(matches[0]);
                    search("");
                  }
                }}
              />
            </div>
            {query && (
              <div className="results">
                {matches.length ? (
                  matches.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        select(p);
                        search("");
                      }}
                    >
                      {p.id} · {p.name} · {deptName(p.dept)}
                    </button>
                  ))
                ) : (
                  <p>Tidak ada hasil untuk filter ini.</p>
                )}
              </div>
            )}
            {person && (
              <div className="notice block-info">
                <h3>
                  {person.name} · {person.id}
                </h3>
                <p>
                  {deptName(person.dept)} · {person.job} sejak {date(person.titles[0].from)}
                </p>
                <p>
                  {usd(person.salary)} sejak {date(person.pay[0].from)}
                </p>
              </div>
            )}
            <div className="actions justify-end">
              <button disabled={!person} className="primary" onClick={() => go(2)}>
                Lanjutkan
                <ArrowRight />
              </button>
            </div>
          </>
        )}
        {step === 2 && person && (
          <form className="stack" noValidate onSubmit={(e) => submit(e, () => go(3))}>
            <h2>
              {person.name} · {person.id}
            </h2>
            <p>
              {deptName(person.dept)} · {person.job} · {usd(person.salary)}
            </p>
            <fieldset>
              <legend className="mb-2">Jenis perubahan*</legend>
              {types.map((type) => (
                <label className="radio py-1" key={type}>
                  <input
                    type="radio"
                    name="type"
                    checked={v.type === type}
                    onChange={() => setField("type", type)}
                  />
                  {type}
                </label>
              ))}
            </fieldset>
            {title &&
              field(
                "job",
                "Jabatan baru*",
                jobs.filter((j) => j !== person.job),
              )}
            {pay && (
              <div>
                {field("salary", "Gaji pokok baru (USD)*", undefined, "number")}
                {+v.salary > person.salary && (
                  <p className="mt-2">
                    Naik {usd(+v.salary - person.salary)} (+
                    {((+v.salary / person.salary - 1) * 100).toFixed(1).replace(".", ",")}%)
                  </p>
                )}
              </div>
            )}
            {field("from", "Tanggal efektif*", undefined, "date")}
            {field("note", "Alasan / catatan (opsional)", undefined, "textarea")}
            <div className="spread">
              <button type="button" onClick={() => go(1)}>
                Kembali
              </button>
              <button className="primary">
                Tinjau perubahan
                <ArrowRight />
              </button>
            </div>
          </form>
        )}
        {step === 3 && (
          <>
            {summary}
            <ol className="list-decimal ml-5 space-y-2">
              <li>
                {what} lama ditutup per {date(dayBefore(v.from))}.
              </li>
              <li>
                {what} baru berlaku mulai {date(v.from)}.
              </li>
              <li>Perubahan dicatat di audit log.</li>
            </ol>
            {v.note && <p>Catatan: {v.note}</p>}
            <div className="notice">
              <Info />
              Semua perubahan diproses dalam satu transaksi. Jika ada yang gagal, tidak ada data
              yang berubah.
            </div>
            <div className="spread">
              <button disabled={saving} onClick={() => go(2)}>
                Kembali
              </button>
              <button disabled={saving} className="primary" onClick={process}>
                {saving ? (
                  <>
                    <LoaderCircle className="animate-spin" />
                    Memproses…
                  </>
                ) : (
                  "Proses promosi"
                )}
              </button>
            </div>
          </>
        )}
        {step === 4 && person && (
          <>
            <CircleCheck className="result-icon" />
            <h2>Promosi berhasil diproses</h2>
            {summary}
            <p>
              Berlaku mulai {date(v.from)} · No. transaksi {tx}
            </p>
            <div className="actions">
              <Link className="button primary" to={"/pegawai/" + person.id}>
                Lihat detail pegawai
              </Link>
              <button
                onClick={() => {
                  select(undefined);
                  set({ type: types[0] });
                  go(1);
                }}
              >
                Proses pegawai lain
              </button>
            </div>
          </>
        )}
        {step === 5 && (
          <>
            <CircleX className="result-icon" />
            <h2>Promosi gagal. Tidak ada data yang berubah (transaksi dibatalkan).</h2>
            <p>Data pegawai sedang diubah pengguna lain, coba lagi.</p>
            <div className="actions">
              <button onClick={() => go(2)}>Kembali ke langkah 2</button>
              <button className="primary" disabled={saving} onClick={process}>
                {saving ? "Memproses…" : "Coba lagi"}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
