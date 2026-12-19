import { useEffect, useState } from "react";
import { NavLink, Link, Outlet, Navigate, useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  TrendingUp,
  ChartColumn,
  History,
  UserCog,
  ShieldCheck,
  Database,
  PanelLeft,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  LogOut,
  SlidersHorizontal,
  Eye,
  EyeOff,
  CircleAlert,
  LockKeyhole,
} from "lucide-react";
import { useApp } from "./store";
import { Logo, IconBtn, Modal } from "./ui";
const nav = [
  ["", "Beranda", LayoutDashboard],
  ["pegawai", "Pegawai", Users],
  ["departemen", "Departemen", Building2],
  ["slip-gaji", "Slip Gaji", FileText],
  ["promosi", "Promosi & Kenaikan Gaji", TrendingUp],
  ["laporan", "Laporan", ChartColumn],
  ["audit-log", "Audit Log", History],
  ["akun-pengguna", "Akun Pengguna", UserCog],
  ["demo-sql", "Demo SQL Injection", ShieldCheck],
  ["integritas-data", "Integritas Data", Database],
] as const;
export default function Shell() {
  const { login, current, role, admin, manager, signIn, scenario, simulate, accounts } = useApp();
  const [small, collapse] = useState(false),
    [menu, open] = useState(false),
    [preview, show] = useState(false);
  const navigate = useNavigate(),
    { pathname } = useLocation(),
    [, base, sub, edit] = pathname.split("/");
  const index = nav.findIndex(([path]) => path === base),
    forbidden =
      base === "403" ||
      (index >= 0 && ((!admin && index >= 6) || (manager && index !== 0 && index !== 5)));
  useEffect(() => {
    open(false);
    window.scrollTo(0, 0);
    simulate("");
    document.title = `${nav[index]?.[1] ?? "Halaman sistem"} · JINKYU`;
  }, [pathname]);
  function changeUser(user: string) {
    show(false);
    open(false);
    simulate("");
    if (user) signIn(user);
    navigate(user ? "/" : "/login");
  }
  if (!login) return <Navigate to="/login" replace />;
  const group = (start: number, end: number) =>
    nav.slice(start, end).map(([path, label, Icon]) =>
      manager && path && path !== "laporan" ? null : (
        <NavLink key={path} title={label} aria-label={label} end={!path} to={"/" + path}>
          <Icon />
          {!small && label}
        </NavLink>
      ),
    );
  return (
    <div className={"shell " + (small ? "collapsed" : "")}>
      <aside>
        <Link className="brand-area" to="/" aria-label="JINKYU">
          <Logo small={small} />
        </Link>
        <nav>
          {group(0, 6)}
          {admin && (
            <>
              <div className="nav-rule" />
              {!small && <h3>Administrasi</h3>}
              {group(6, 10)}
            </>
          )}
        </nav>
        <div className="sidebar-bottom">
          <button title="Pratinjau layar" onClick={() => show(true)}>
            <SlidersHorizontal />
            {!small && (
              <>
                Pratinjau layar
                <ChevronRight className="ml-auto" />
              </>
            )}
          </button>
          <button title="Keluar" onClick={() => changeUser("")}>
            <LogOut />
            {!small && "Keluar"}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <div className="topbar spread">
          <div className="crumbs">
            <IconBtn
              label={small ? "Perluas sidebar" : "Ciutkan sidebar"}
              onClick={() => collapse(!small)}
            >
              <PanelLeft />
            </IconBtn>
            <i />
            {index > 0 && (
              <>
                <Link to="/">Beranda</Link>
                <ChevronRight />
              </>
            )}
            {sub && index === 1 ? (
              <>
                <Link to="/pegawai">Pegawai</Link>
                <ChevronRight />
                {edit ? "Ubah data" : sub === "tambah" ? "Tambah pegawai" : "Detail pegawai"}
              </>
            ) : forbidden ? (
              "Akses ditolak"
            ) : (
              (nav[index]?.[1] ?? "Halaman sistem")
            )}
          </div>
          <div className="userbar">
            <CalendarDays />
            Periode: Agustus 2002
            <i />
            <button className="plain" aria-expanded={menu} onClick={() => open(!menu)}>
              <span className="avatar">
                {current.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              {current.name}
              <span className="role">{role}</span>
              <ChevronDown />
            </button>
            {menu && (
              <>
                <div className="dismiss" onClick={() => open(false)} />
                <div
                  className="dropdown"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") open(false);
                  }}
                >
                  <button autoFocus onClick={() => show(true)}>
                    <SlidersHorizontal />
                    Pratinjau layar
                  </button>
                  <button onClick={() => changeUser("")}>
                    <LogOut />
                    Keluar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
        <main key={role + pathname}>
          {scenario === "server" && (
            <div className="notice mb-6">
              <CircleAlert />
              Terjadi gangguan pada server. Coba lagi beberapa saat.
              <button className="ml-auto" onClick={() => simulate("")}>
                Muat ulang
              </button>
            </div>
          )}
          {forbidden ? <SystemPage denied /> : <Outlet />}
        </main>
      </div>
      {preview && (
        <Modal title="Pratinjau layar" close={() => show(false)}>
          <p>Prototipe dengan data contoh. Perubahan hanya berlaku selama pratinjau ini.</p>
          <h3 className="mt-5 mb-2">Masuk sebagai</h3>
          <div className="actions">
            {accounts.slice(0, 3).map((a) => (
              <button
                key={a.user}
                disabled={!a.active}
                className={a.user === login ? "primary" : ""}
                onClick={() => changeUser(a.user)}
              >
                {a.role}
              </button>
            ))}
            <button onClick={() => changeUser("")}>Login</button>
          </div>
          <h3 className="mt-6 mb-2">Kondisi layar</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries({
              "": "Normal",
              loading: "Daftar memuat",
              empty: "Daftar kosong",
              error: "Daftar gagal dimuat",
              server: "Gangguan server",
              expired: "Sesi berakhir",
              ...(!manager ? { failure: "Promosi gagal" } : {}),
              ...(admin ? { mismatch: "Integritas berbeda" } : {}),
              403: "403 · Akses ditolak",
              404: "404 · Tidak ditemukan",
            }).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  show(false);
                  open(false);
                  if (["403", "404"].includes(key)) navigate("/" + key);
                  else if (key === "failure") navigate("/promosi?gagal=1");
                  else if (key === "mismatch") navigate("/integritas-data?beda=1");
                  else simulate(key);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </Modal>
      )}
      {scenario === "expired" && (
        <Modal title="Sesi berakhir">
          <p>Sesi Anda berakhir. Silakan masuk kembali.</p>
          <footer>
            <button className="primary" onClick={() => changeUser("")}>
              Masuk
            </button>
          </footer>
        </Modal>
      )}
    </div>
  );
}
export function SystemPage({ denied = false }: { denied?: boolean }) {
  return (
    <div className="empty system">
      <h1>{denied ? "403 · Akses ditolak" : "404"}</h1>
      <p>{denied ? "Anda tidak punya akses ke halaman ini." : "Halaman tidak ditemukan."}</p>
      <Link className="button primary" to="/">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
export function Login() {
  const { accounts, signIn } = useApp(),
    navigate = useNavigate();
  useEffect(() => {
    signIn("");
  }, []);
  const [user, setUser] = useState(""),
    [pass, setPass] = useState(""),
    [visible, show] = useState(false),
    [attempts, fail] = useState(0),
    [seconds, count] = useState(0);
  useEffect(() => {
    if (seconds) {
      const t = setTimeout(() => {
        count(seconds - 1);
        if (seconds === 1) fail(0);
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [seconds]);
  return (
    <div className="login">
      <div>
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (seconds) return;
            const found = accounts.find(
              (a) => a.user === user.trim() && a.demo === pass && a.active,
            );
            if (found) {
              signIn(found.user);
              navigate("/");
            } else {
              fail(attempts + 1);
              if (attempts >= 4) count(60);
            }
          }}
        >
          <Logo />
          <p>Sistem Informasi Kepegawaian dan Penggajian · PT Hikari Karya</p>
          {!!attempts && (
            <div className="notice" role="alert">
              <CircleAlert />
              {seconds
                ? "Terlalu banyak percobaan. Coba lagi dalam 1 menit."
                : "Nama pengguna atau kata sandi salah."}
            </div>
          )}
          <label>
            Nama pengguna
            <input autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} />
          </label>
          <label>
            Kata sandi
            <div className="password">
              <input
                autoComplete="current-password"
                type={visible ? "text" : "password"}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
              <IconBtn label={visible ? "Sembunyikan" : "Tampilkan"} onClick={() => show(!visible)}>
                {visible ? <EyeOff /> : <Eye />}
              </IconBtn>
            </div>
          </label>
          <button className="primary" disabled={!!seconds}>
            Masuk {seconds ? `(${seconds} detik)` : ""}
          </button>
          <details>
            <summary>Gunakan akun contoh</summary>
            <div className="actions mt-3">
              {accounts.slice(0, 3).map((a) => (
                <button
                  key={a.user}
                  type="button"
                  onClick={() => {
                    setUser(a.user);
                    setPass("jinkyu");
                  }}
                >
                  {a.role}
                </button>
              ))}
            </div>
          </details>
        </form>
        <p className="flex items-center justify-center gap-2 mt-5">
          <LockKeyhole size={14} />
          Hanya untuk pengguna internal. Aktivitas dicatat.
        </p>
      </div>
    </div>
  );
}
