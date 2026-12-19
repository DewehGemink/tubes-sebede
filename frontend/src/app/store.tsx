import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

export const num = (n: number) => n.toLocaleString("id-ID");
export const usd = (n: number) => "USD " + num(n);
export const months = ["Maret", "April", "Mei", "Juni", "Juli", "Agustus"];
export const periods = months.map((m) => m + " 2002");
export const totals = [1092480000, 1135200000, 1118900000, 1168320000, 1172850000, 1203450000];
export function date(s: string) {
  if (!s) return "—";
  const [y, m, d] = s.split("T")[0].split("-");
  return `${+d} ${"Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des".split(" ")[+m - 1]} ${y}`;
}
export const timestamp = (s: string) => date(s) + " " + s.slice(11);
export const dayBefore = (s: string) =>
  new Date(Date.parse(s) - 86400000).toISOString().slice(0, 10);
export const roles = ["Admin", "Staf HR", "Manajer"];
export const jobs = [
  "Staff",
  "Senior Staff",
  "Engineer",
  "Senior Engineer",
  "Assistant Engineer",
  "Technique Leader",
  "Manager",
];
const departments = [
  "Marketing",
  "Finance",
  "Human Resources",
  "Production",
  "Development",
  "Quality Management",
  "Sales",
  "Research",
  "Customer Service",
].map((name, i) => ({
  name,
  code: `d00${i + 1}`,
  manager: [
    "Vishwani Minakawa",
    "Isamu Legleitner",
    "Karsten Sigstam",
    "Oscar Ghazalie",
    "Leon DasSarma",
    "Dung Pesch",
    "Hauke Zhang",
    "Hilary Kambil",
    "Yuchang Weedman",
  ][i],
  count: [14842, 12437, 12898, 53304, 61386, 14546, 37701, 15441, 17569][i],
}));
export type Dept = (typeof departments)[number];
const first =
  "Georgi Bezalel Parto Chirstian Kyoichi Anneke Tzvetan Saniya Sumant Duangkaew Mary Patricio Eberhardt Berni Pradeep Elvia Kazuhito Cristinel Lillian Lucien Ramzi Helena Nathaniel Akemi Ingo Susanne Valerio Petra Claudio Dinesh Gabriel Niklas Yvonne Selwyn Oscar Isamu Hilda Uri Lars Monica Carlos Zita".split(
    " ",
  );
const last =
  "Facello Simmel Bamford Koblick Maliniak Preusig Zielinski Kalloufi Peac Piazza Sluis Bridgland Terkki Genin Kalloufi Oquendo Weedman Schein Boulton Pesch DasSarma Faith Minakawa Cameron Sigstam Zhang Kambil Ghazalie Legleitner".split(
    " ",
  );
export type Employee = {
  id: number;
  name: string;
  gender: string;
  dept: string;
  job: string;
  salary: number;
  active: boolean;
  start: string;
  birth: string;
  nik: string;
  phone: string;
  pay: { value: number; from: string }[];
  titles: { value: string; from: string }[];
};
const employees: Employee[] = Array.from({ length: 405 }, (_, i) => {
  const job = jobs[[3, 0, 3, 3, 1, 2, 0, 4][i] ?? (i * 5) % 7],
    salary =
      [88958, 72527, 43311, 74057, 94692, 43311, 88070, 52668][i] ?? 40000 + ((i * 27881) % 109000);
  const start =
    [
      "1986-06-26",
      "1985-11-21",
      "1986-08-28",
      "1986-12-01",
      "1989-09-12",
      "1989-06-02",
      "1989-02-10",
      "1994-09-15",
    ][i] ?? `${1985 + (i % 11)}-05-12`;
  return {
    id: 10001 + i,
    name: first[i % first.length] + " " + last[i % last.length],
    gender: i % 4 === 1 ? "P" : "L",
    dept: departments[[4, 6, 3, 3, 2, 4, 0, 4][i] ?? i % 9].code,
    job,
    salary,
    active: i % 23 !== 7,
    start,
    birth: i ? `${1952 + (i % 15)}-04-16` : "1953-09-02",
    nik: "357812345678" + String(12 + i).padStart(4, "0"),
    phone: "08123456" + String(i + 1023),
    pay: [
      { value: salary, from: "2002-01-01" },
      { value: Math.round(salary * 0.94), from: "2001-01-01" },
      { value: Math.round(salary * 0.89), from: "2000-01-01" },
      { value: Math.round(salary * 0.84), from: "1999-01-01" },
      { value: Math.round(salary * 0.75), from: start },
    ],
    titles: [
      { value: job, from: "1998-06-26" },
      {
        value:
          job === "Engineer"
            ? "Assistant Engineer"
            : job.includes("Engineer")
              ? "Engineer"
              : "Staff",
        from: start,
      },
    ],
  };
});
const users = [
  ["admin", "Andi Pratama"],
  ["rina.hr", "Rina Putri"],
  ["manajer", "Budi Santoso"],
  ["maya.hr", "Maya Sari"],
].map(([user, name], i) => ({
  user,
  name,
  role: roles[i % 3 === 0 && i ? 1 : i],
  active: i !== 3,
  last: `16 Des 2026 0${9 - i}:30:00`,
  demo: "jinkyu",
}));
export type User = (typeof users)[number];
const logs = [
  [
    "10:42:11",
    "rina.hr",
    "UPDATE",
    "salaries",
    "10001",
    "Gaji 88.958 → 93.158",
    "88.958",
    "93.158",
  ],
  [
    "10:42:11",
    "rina.hr",
    "INSERT",
    "titles",
    "10001",
    "Jabatan baru: Technique Leader",
    "—",
    "Technique Leader",
  ],
  [
    "10:15:03",
    "admin",
    "LIHAT DATA SENSITIF",
    "employees",
    "10002",
    "Membuka NIK",
    "Tersamar",
    "Ditampilkan",
  ],
  [
    "09:58:47",
    "rina.hr",
    "INSERT",
    "employees",
    "500025",
    "Pegawai baru: Ayu Lestari",
    "—",
    "Ayu Lestari",
  ],
  [
    "09:32:20",
    "admin",
    "UPDATE",
    "departments",
    "d005",
    "Nama departemen diubah",
    "Engineering",
    "Development",
  ],
  ["09:21:44", "admin", "DELETE", "app_users", "hr.01", "Menghapus akun", "hr.01", "—"],
].map(([time, user, action, table, id, summary, old, next]) => ({
  time: "2026-12-16T" + time,
  user,
  role: user === "admin" ? "Admin" : "Staf HR",
  action,
  table,
  id,
  summary,
  old,
  next,
}));
export type Log = (typeof logs)[number];
export const pause = (ms = 550) => new Promise((resolve) => setTimeout(resolve, ms));
function useModel() {
  const [people, setPeople] = useState(employees),
    [depts, setDepts] = useState(departments),
    [audit, setAudit] = useState(logs),
    [accounts, setAccounts] = useState(users);
  const [login, setLogin] = useState(() => sessionStorage.getItem("jinkyu-preview") ?? "admin");
  const current = accounts.find((x) => x.user === login) ?? accounts[0],
    role = current.role,
    admin = role === "Admin",
    manager = role === "Manajer";
  function signIn(user: string) {
    sessionStorage.setItem("jinkyu-preview", user);
    setLogin(user);
  }
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(t);
    }
  }, [message]);
  const notify = (text: string, error = false) => setMessage({ text, error });
  const [scenario, simulate] = useState("");
  const [baseline, setBaseline] = useState<{ values: string[]; time: string } | null>(null);
  function record(
    action: string,
    table: string,
    id: string | number,
    summary: string,
    old = "—",
    next = summary,
  ) {
    setAudit((prev) => [
      {
        user: current.user,
        role,
        time: `2026-12-16T11:${String(Math.floor(prev.length / 60) % 60).padStart(2, "0")}:${String(prev.length % 60).padStart(2, "0")}`,
        action,
        table,
        id: String(id),
        summary,
        old,
        next,
      },
      ...prev,
    ]);
  }
  const deptName = (code: string) => depts.find((d) => d.code === code)?.name ?? "—";
  const [nextId, setNextId] = useState(500025);
  return {
    people,
    setPeople,
    depts,
    setDepts,
    deptName,
    audit,
    record,
    accounts,
    setAccounts,
    login,
    current,
    signIn,
    role,
    admin,
    manager,
    message,
    notify,
    scenario,
    simulate,
    baseline,
    setBaseline,
    nextId,
    setNextId,
  };
}
const Context = createContext<ReturnType<typeof useModel>>(null!);
export const useApp = () => useContext(Context);
export default function Store({ children }: { children: ReactNode }) {
  const model = useModel();
  const msg = model.message;
  return (
    <Context.Provider value={model}>
      {children}
      {msg && (
        <div className={"toast " + (msg.error ? "danger" : "")} role="alert">
          {msg.error ? <XCircle /> : <CheckCircle2 />}
          {msg.text}
        </div>
      )}
    </Context.Provider>
  );
}
