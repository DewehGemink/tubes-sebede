import { createBrowserRouter } from "react-router";
import Shell, { Login, SystemPage } from "./Shell";
import Home from "./Home";

const employees = (screen: keyof typeof import("./Employees")) => async () => ({
  Component: (await import("./Employees"))[screen],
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
      { path: "audit-log", lazy: async () => ({ Component: (await import("./Audit")).default }) },
      { path: "akun-pengguna", lazy: async () => ({ Component: (await import("./Accounts")).default }) },
      { path: "demo-sql", lazy: async () => ({ Component: (await import("./SqlDemo")).default }) },
      { path: "integritas-data", lazy: async () => ({ Component: (await import("./Integrity")).default }) },
      { path: "*", Component: SystemPage },
    ],
  },
]);
