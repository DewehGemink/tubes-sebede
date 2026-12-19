import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Building2,
  ChevronDown,
  Files,
  FileSearch,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { months, num, timestamp, totals, usd, useApp } from "./store";
import { Header } from "./ui";
export function LineChart({
  values,
  labels,
  money = false,
}: {
  values: number[];
  labels: string[];
  money?: boolean;
}) {
  const [focus, point] = useState<number | null>(null);
  const min = Math.min(...values),
    max = Math.max(...values),
    range = max - min || 1;
  const step = money ? 40000000 : Math.max(1000, Math.ceil(range / 3500) * 1000);
  const floor = money ? 1060000000 : Math.floor(min / step) * step;
  const steps = Math.max(4, Math.ceil((max - floor) / step));
  const dots = values.map((v, i) => ({
    x: values.length === 1 ? 50 : (100 * i) / (values.length - 1),
    y: 100 - ((v - floor) / (steps * step)) * 100,
  }));
  const d = dots
    .map(({ x, y }, i) => {
      if (!i) return `M${x},${y}`;
      const prev = dots[i - 1];
      const gap = (x - prev.x) * 0.34;
      return `C${prev.x + gap},${prev.y} ${x - gap},${y} ${x},${y}`;
    })
    .join(" ");
  const active = focus !== null && dots[focus] ? focus : dots.length - 1;
  return (
    <div className="line-chart" onMouseLeave={() => point(null)}>
      {Array.from({ length: steps + 1 }, (_, i) => (
        <div key={i} className="gridline" style={{ bottom: `${(100 * i) / steps}%` }}>
          <span>
            {money
              ? ((floor + i * step) / 1e9).toFixed(2).replace(".", ",") + " M"
              : num(floor + i * step)}
          </span>
        </div>
      ))}
      {values.length > 1 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={d + " L100,100 H0 Z"} fill="#ededed" fillOpacity=".65" />
          <path
            d={d}
            fill="none"
            stroke="#151515"
            strokeWidth="2.6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {dots.map(({ x, y }, i) => (
        <div key={i} className="chart-tick" style={{ left: x + "%" }}>
          <button
            aria-label={labels[i] + ": " + usd(values[i])}
            onFocus={() => point(i)}
            onBlur={() => point(null)}
            onMouseEnter={() => point(i)}
            onClick={() => point(i)}
            className={active === i ? "dot selected" : "dot"}
            style={{ top: y + "%" }}
          />
          {active === i && (
            <b
              style={{ top: y + "%" }}
              className={"tooltip " + (x > 78 ? "end" : x < 20 ? "start" : "")}
            >
              {usd(values[i])}
            </b>
          )}
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
export function Bars({ values }: { values: { title: string; value: number }[] }) {
  const max = Math.max(...values.map((v) => v.value));
  return (
    <div className="bars">
      {values.map((v) => (
        <div key={v.title}>
          <span>{v.title}</span>
          <div>
            <div style={{ width: (100 * v.value) / max + "%" }} />
          </div>
          <b>{num(v.value)}</b>
        </div>
      ))}
    </div>
  );
}
export default function Home() {
  const { admin, manager, audit, depts, scenario, simulate } = useApp(),
    navigate = useNavigate();
  const [range, choose] = useState(6);
  const count = depts.reduce((a, d) => a + d.count, 0);
  const stats = [
    { label: "Pegawai aktif", value: num(count), Icon: Users },
    ...(!manager ? [{ label: "Departemen", value: num(depts.length), Icon: Building2 }] : []),
    { label: "Total gaji bersih", value: "1.203.450.000", currency: true, Icon: Banknote },
    manager
      ? {
          label: "Rata-rata gaji bersih",
          value: num(Math.round(totals[5] / count)),
          currency: true,
          Icon: Wallet,
        }
      : { label: "Slip gaji", value: "240.124", Icon: Files },
  ];
  return (
    <>
      <Header title="Beranda" sub="Ringkasan kepegawaian dan penggajian PT Hikari Karya." />
      <div className="dashboard">
        <section className="stats">
          {stats.map(({ label, value, Icon, currency }) => (
            <div className="card metric" key={label}>
              <div className="spread">
                {label}
                <span>
                  <Icon />
                </span>
              </div>
              <div className="metric-value">
                {currency && <small>USD </small>}
                {value}
              </div>
            </div>
          ))}
        </section>
        {manager ? (
          <div className="card padded">
            <div className="spread mb-6">
              <h2>Total gaji per departemen · Agustus 2002 (USD)</h2>
              <Link to="/laporan" className="button primary">
                Buka laporan lengkap
                <ArrowRight />
              </Link>
            </div>
            <Bars
              values={depts.map((d) => ({
                title: d.name,
                value: Math.round((d.count / count) * totals[5]),
              }))}
            />
          </div>
        ) : (
          <section className="summary-grid">
            <div className="card chart-panel">
              <div className="spread">
                <h2>Tren gaji bersih</h2>
                <div className="range">
                  <select
                    aria-label="Rentang periode"
                    value={range}
                    onChange={(e) => choose(+e.target.value)}
                  >
                    <option value={6}>Maret – Agustus 2002</option>
                    <option value={3}>Juni – Agustus 2002</option>
                  </select>
                  <ChevronDown />
                </div>
              </div>
              <LineChart money values={totals.slice(-range)} labels={months.slice(-range)} />
            </div>
            <div className="card quick">
              <h2>Aksi cepat</h2>
              {(
                [
                  ["Tambah pegawai", "/pegawai/tambah", UserPlus],
                  ["Cari slip gaji", "/slip-gaji", FileSearch],
                  ["Proses promosi", "/promosi", TrendingUp],
                ] as const
              ).map(([label, path, Icon]) => (
                <Link key={path} to={path}>
                  <span>
                    <Icon />
                  </span>
                  {label}
                  <ArrowUpRight />
                </Link>
              ))}
            </div>
          </section>
        )}
        {admin && (
          <section className="card recent">
            <div className="spread">
              <h2>Aktivitas terbaru</h2>
              <Link to="/audit-log">
                Lihat semua
                <ArrowRight />
              </Link>
            </div>
            {["error", "empty", "loading"].includes(scenario) ? (
              <div className="empty">
                {scenario === "loading" ? (
                  <div className="skeleton w-full" />
                ) : scenario === "error" ? (
                  "Gagal memuat data. Periksa koneksi ke server."
                ) : (
                  "Belum ada aktivitas."
                )}
                <button onClick={() => simulate("")}>
                  {scenario === "error" ? "Coba lagi" : "Kembali"}
                </button>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    {["Waktu", "Pengguna", "Aksi", "Tabel"].map((n) => (
                      <th key={n}>{n}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {audit.slice(0, 5).map((r, i) => (
                    <tr
                      key={i}
                      tabIndex={0}
                      className="clickable"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") navigate("/audit-log?detail=" + i);
                      }}
                      onClick={() => navigate("/audit-log?detail=" + i)}
                    >
                      <td>{timestamp(r.time)}</td>
                      <td>{r.user}</td>
                      <td>
                        <span className="audit-label">{r.action}</span>
                      </td>
                      <td>{r.table}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}
      </div>
    </>
  );
}
