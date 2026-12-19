import { createBrowserRouter } from "react-router";
import Shell, { Login, SystemPage } from "./Shell";
import Home from "./Home";

const employees = (screen: keyof typeof import("./Employees")) => async () => ({
  Component: (await import("./Employees"))[screen],
});
const admin = (screen: keyof typeof import("./Admin")) => async () => ({
  Component: (await import("./Admin"))[screen],
});

export const router = createBrowserRouter([
  { path: "/login", Component: Login },
  {
    path: "/",
    Component: Shell,
    children: [
      { index: true, Component: Home },
      { path: "pegawai", lazy: employees("default") },
      { path: "pegawai/tambah", lazy: employees("EmployeeForm") },
      { path: "pegawai/:id", lazy: employees("Profile") },
      { path: "pegawai/:id/ubah", lazy: employees("EmployeeForm") },
      { path: "departemen", lazy: employees("Departments") },
      { path: "slip-gaji", lazy: async () => ({ Component: (await import("./Payroll")).default }) },
      { path: "promosi", lazy: async () => ({ Component: (await import("./Promotion")).default }) },
      { path: "laporan", lazy: async () => ({ Component: (await import("./Reports")).default }) },
      { path: "audit-log", lazy: admin("default") },
      { path: "akun-pengguna", lazy: admin("Accounts") },
      { path: "demo-sql", lazy: admin("Security") },
      { path: "integritas-data", lazy: admin("Integrity") },
      { path: "*", Component: SystemPage },
    ],
  },
]);
