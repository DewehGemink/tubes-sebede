import { useState } from "react";
import { FileSearch, Printer } from "lucide-react";
import { periods, date, usd, useApp, type Employee } from "./store";
import { Badge, Header, Logo, Modal, Table, useFilters, type Column } from "./ui";
const statuses = ["Dibayar", "Menunggu", "Dibatalkan"];
export function slips(employee: Employee) {
  const { id, start, pay, titles } = employee;
  return periods
    .flatMap((period, i) => {
      const end = `2002-0${i + 3}-${[31, 30, 31, 30, 31, 31][i]}`;
      if (start > end || (!employee.active && i === 5)) return [];
      const basic = Math.round((pay.find((p) => p.from <= end)?.value ?? 0) / 12),
        allowance = Math.round(basic * 0.12),
        extra = [312, 0, 180][id - 10001] ?? (id * 71) % 450,
        deduction = Math.round(basic * 0.1);
      const status = statuses[id % 13 === 1 ? 2 : id % 7 === 0 || id === 10003 ? 1 : 0];
      return [
        {
          id: 1185402 + id - 10001 - (5 - i) * 210000,
          period,
          employee,
          job: titles.find((p) => p.from <= end)?.value,
          basic,
          allowance,
          extra,
          deduction,
          net: basic + allowance + extra - deduction,
          status,
          paid: status === "Dibayar" ? end : "",
        },
      ];
    })
    .reverse();
}
type Slip = ReturnType<typeof slips>[number];
function SlipTable({ rows, reset }: { rows: Slip[]; reset?: () => void }) {
  const { deptName } = useApp(),
    [slip, select] = useState<Slip>();
  const cols: Column<Slip>[] = [
    ["ID slip", (r) => r.id],
    ["Periode", (r) => periods.indexOf(r.period), (r) => r.period],
  ];
  if (reset)
    cols.push(
      ["No. pegawai", (r) => r.employee.id],
      ["Nama", (r) => r.employee.name],
      ["Departemen", (r) => deptName(r.employee.dept)],
    );
  cols.push(
    ["Gaji pokok", (r) => r.basic, (r) => usd(r.basic), true],
    ["Tunjangan", (r) => r.allowance, (r) => usd(r.allowance), true],
    ["Lembur", (r) => r.extra, (r) => usd(r.extra), true],
    ["Potongan", (r) => r.deduction, (r) => usd(r.deduction), true],
    ["Gaji bersih", (r) => r.net, (r) => <b>{usd(r.net)}</b>, true],
    ["Status", (r) => r.status, (r) => <Badge text={r.status} />],
  );
  return (
    <>
      <Table rows={rows} cols={cols} paged={!!reset} query click={select} reset={reset} />
      {slip && (
        <Modal title={<Logo />} drawer close={() => select(undefined)}>
          <div className="stack">
            <div className="spread">
              <h2>Slip Gaji · {slip.period}</h2>
              <Badge text={slip.status} />
            </div>
            <dl className="receipt">
              {[
                ["ID slip", slip.id],
                ["Tanggal bayar", date(slip.paid)],
                ["No. pegawai", slip.employee.id],
                ["Nama", slip.employee.name],
                ["Departemen", deptName(slip.employee.dept)],
                ["Jabatan", slip.job],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <dl className="receipt money">
              {[
                ["Gaji pokok", usd(slip.basic)],
                ["Tunjangan", usd(slip.allowance)],
                ["Lembur", usd(slip.extra)],
                ["Potongan", "− " + usd(slip.deduction)],
                ["Gaji bersih", usd(slip.net)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <footer>
            <button onClick={() => select(undefined)}>Tutup</button>
            <button className="primary" onClick={() => window.print()}>
              <Printer />
              Cetak
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
export function EmployeeSlips({ employee }: { employee: Employee }) {
  return <SlipTable rows={slips(employee)} />;
}
export default function Payroll() {
  const { people, depts } = useApp(),
    f = useFilters(),
    [warn, setWarn] = useState("");
  const { q, dept, min, max, status } = f.filters,
    selected = periods.filter((p) => f.filters[p]),
    summary = [
      q,
      dept,
      ...selected,
      min && "Min. " + usd(+min),
      max && "Maks. " + usd(+max),
      status,
    ]
      .filter(Boolean)
      .join(" · ");
  const rows = summary
    ? people
        .filter(
          (p) =>
            (!dept || p.dept === depts.find((d) => d.name === dept)?.code) &&
            (!q || `${p.id} ${p.name}`.toLowerCase().includes(q.toLowerCase().trim())),
        )
        .flatMap(slips)
        .filter(
          (r) =>
            (!selected.length || selected.includes(r.period)) &&
            (!min || r.net >= +min) &&
            (!max || r.net <= +max) &&
            (!status || status === r.status),
        )
    : [];
  return (
    <>
      <Header title="Slip Gaji" sub="Cari slip gaji bulanan pegawai." />
      <div className="card filters">
        <form
          onReset={() => setWarn("")}
          onSubmit={(e) => {
            e.preventDefault();
            if (!Object.values(f.v).some((v) => v.trim()))
              return setWarn("Pilih minimal satu filter lalu tekan Cari.");
            if (f.v.min && f.v.max && +f.v.min > +f.v.max)
              return setWarn("Gaji minimum tidak boleh melebihi gaji maksimum.");
            setWarn("");
            f.submit(e);
          }}
        >
          {f.input("q", "Cari nama atau nomor pegawai…")}
          {f.input(
            "dept",
            "Departemen",
            depts.map((d) => d.name),
          )}
          {f.input("min", "Gaji bersih min. (USD)", undefined, "number")}
          {f.input("max", "Gaji bersih maks. (USD)", undefined, "number")}
          {f.input("status", "Status", statuses)}
          <fieldset className="flex-1">
            <legend className="mb-2">Periode · 2002</legend>
            <div className="actions">
              {periods.map((p) => (
                <label className="radio" key={p}>
                  <input
                    type="checkbox"
                    checked={!!f.v[p]}
                    onChange={(e) => f.set({ ...f.v, [p]: e.target.checked ? p : "" })}
                  />
                  {p.split(" ")[0]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="actions">
            <button className="primary">Cari</button>
            <button
              type="button"
              onClick={() => {
                setWarn("");
                f.reset();
              }}
            >
              Reset
            </button>
          </div>
        </form>
        {warn && (
          <strong className="block mt-4" role="alert">
            {warn}
          </strong>
        )}
        {f.chips()}
      </div>
      {summary ? (
        <>
          <h3 className="mb-4">Hasil untuk: {summary}</h3>
          <SlipTable rows={rows} reset={f.reset} key={summary} />
        </>
      ) : (
        <div className="card empty">
          <FileSearch />
          Pilih minimal satu filter lalu tekan Cari.
        </div>
      )}
    </>
  );
}
