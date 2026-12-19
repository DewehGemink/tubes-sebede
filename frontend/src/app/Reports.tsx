import { useState } from "react";
import { Download } from "lucide-react";
import { num, usd, useApp, periods, totals } from "./store";
import { Header, Table, Tabs, type Column } from "./ui";
import { Bars } from "./Home";
import { slips } from "./Payroll";
const tabs = ["Total gaji per bulan", "Top 10 gaji", "Pegawai per departemen"];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const shades = ["#171717", "#888", "#ccc", "#555", "#aaa", "#333", "#ddd", "#666", "#999"];
function Pattern({ i }: { i: number }) {
  return (
    <svg width="100%" height="100%" aria-hidden="true">
      <rect width="100%" height="100%" fill={shades[i % 9]} />
      {i % 2 === 1 && <rect width="100%" height="100%" fill="url(#lines)" />}
    </svg>
  );
}
export default function Reports() {
  const { manager, depts, deptName, people, notify } = useApp();
  const [tab, change] = useState(0),
    [start, from] = useState(0),
    [end, to] = useState(5),
    [dept, filter] = useState("");
  const range = periods.slice(start, end + 1),
    list = depts.filter((d) => !dept || d.code === dept),
    total = sum(depts.map((d) => d.count));
  const data = list.map((d) => ({
    name: d.name,
    values: range.map((_, i) => Math.round((totals[start + i] * d.count) / total)),
  }));
  const sums = range.map((_, i) => sum(data.map((d) => d.values[i])));
  const pivot: Column<(typeof data)[number]>[] = [["Departemen", (r) => r.name]];
  range.forEach((p, i) => pivot.push([p, (r) => r.values[i], (r) => usd(r.values[i]), true]));
  pivot.push(["Total", (r) => sum(r.values), (r) => <b>{usd(sum(r.values))}</b>, true]);
  const top = people
    .filter((p) => !dept || p.dept === dept)
    .flatMap((p) => {
      const best = slips(p)
        .filter((s) => range.includes(s.period) && s.status === "Dibayar")
        .sort((a, b) => b.net - a.net)[0];
      return best
        ? [
            {
              id: manager ? "Disembunyikan" : p.id,
              name: manager ? "Disembunyikan" : p.name,
              dept: deptName(p.dept),
              job: best.job ?? p.job,
              net: best.net,
            },
          ]
        : [];
    })
    .sort((a, b) => b.net - a.net)
    .slice(0, 10)
    .map((p, i) => ({ ...p, rank: i + 1 }));
  const ranking: Column<(typeof top)[number]>[] = [
    ["Peringkat", (r) => r.rank],
    ["No. pegawai", (r) => r.id],
    ["Nama", (r) => r.name],
    ["Departemen", (r) => r.dept],
    ["Jabatan", (r) => r.job],
    ["Gaji bersih", (r) => r.net, (r) => usd(r.net), true],
  ];
  const summary = list.map((d) => {
    const salaries = people
      .filter((p) => p.dept === d.code && p.active)
      .map((p) =>
        Math.round((p.salary * sum(totals.slice(start, end + 1))) / range.length / totals[5]),
      );
    return {
      name: d.name,
      count: d.count,
      avg: Math.round(sum(salaries) / (salaries.length || 1)),
      high: salaries.length ? Math.max(...salaries) : 0,
      low: salaries.length ? Math.min(...salaries) : 0,
    };
  });
  const counts: Column<(typeof summary)[number]>[] = [
    ["Departemen", (r) => r.name],
    ["Jumlah pegawai", (r) => r.count, (r) => num(r.count), true],
    ["Rata-rata gaji pokok", (r) => r.avg, (r) => usd(r.avg), true],
    ["Gaji tertinggi", (r) => r.high, (r) => usd(r.high), true],
    ["Gaji terendah", (r) => r.low, (r) => usd(r.low), true],
  ];
  function download<T>(cols: Column<T>[], rows: T[], extra: (number | string)[][] = []) {
    const csv = [cols.map((c) => c[0]), ...rows.map((r) => cols.map((c) => c[1](r))), ...extra]
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `${tabs[tab]} ${range[0]} - ${range.at(-1)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    notify("Laporan CSV berhasil dibuat");
  }
  function reset() {
    from(0);
    to(5);
    filter("");
  }
  return (
    <>
      <Header
        title="Laporan Penggajian"
        sub="Tinjau gaji dan jumlah pegawai berdasarkan periode dan departemen."
      >
        <button
          className="primary"
          onClick={() =>
            tab === 0
              ? download(pivot, data, [["Total", ...sums, sum(sums)]])
              : tab === 1
                ? download(ranking, top)
                : download(counts, summary)
          }
        >
          <Download />
          Unduh CSV
        </button>
      </Header>
      <div className="card filters">
        <div className="actions items-end">
          {["Dari periode", "Sampai periode"].map((s, k) => (
            <label key={s}>
              {s}
              <select
                value={k ? end : start}
                onChange={(e) => {
                  const n = +e.target.value;
                  if (k) {
                    to(n);
                    if (n < start) from(n);
                  } else {
                    from(n);
                    if (n > end) to(n);
                  }
                }}
              >
                {periods.map((p, i) => (
                  <option key={p} value={i}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          ))}
          {!manager && (
            <label>
              Departemen
              <select value={dept} onChange={(e) => filter(e.target.value)}>
                <option value="">Semua</option>
                {depts.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button onClick={reset}>Reset</button>
        </div>
      </div>
      <Tabs list={tabs} tab={tab} change={change} />
      <div className="stack" key={tab + range.join() + dept}>
        {tab === 0 ? (
          <>
            <div className="card padded">
              <h2>Total gaji bersih (USD)</h2>
              <svg width="0" height="0">
                <defs>
                  <pattern id="lines" width="6" height="6" patternUnits="userSpaceOnUse">
                    <path d="M0 6L6 0" stroke="white" strokeWidth="1.4" />
                  </pattern>
                </defs>
              </svg>
              <div className="vertical-bars">
                {range.map((p, i) => (
                  <div key={p}>
                    <b>{num(sums[i])}</b>
                    {data.map((d, j) => (
                      <div
                        key={d.name}
                        title={d.name + ": " + usd(d.values[i])}
                        style={{ height: (150 * d.values[i]) / (Math.max(...sums) || 1) }}
                      >
                        <Pattern i={j} />
                      </div>
                    ))}
                    <span>{p}</span>
                  </div>
                ))}
              </div>
              <div className="legend">
                {data.map((d, j) => (
                  <span key={d.name}>
                    <i>
                      <Pattern i={j} />
                    </i>
                    {d.name}
                  </span>
                ))}
              </div>
            </div>
            <Table
              cols={pivot}
              rows={data}
              query
              footer={
                <tfoot>
                  <tr>
                    <td>Total</td>
                    {[...sums, sum(sums)].map((n, i) => (
                      <td key={i} className="number">
                        {usd(n)}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              }
            />
          </>
        ) : tab === 1 ? (
          <Table cols={ranking} rows={top} query reset={reset} />
        ) : (
          <>
            <div className="card padded">
              <h2 className="mb-5">Jumlah pegawai aktif</h2>
              <Bars values={summary.map((d) => ({ title: d.name, value: d.count }))} />
            </div>
            <Table cols={counts} rows={summary} query />
          </>
        )}
      </div>
    </>
  );
}
