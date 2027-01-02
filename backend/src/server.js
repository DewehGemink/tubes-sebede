import cookieParser from "cookie-parser";
import express from "express";
import { query } from "./db.js";
import { Gagal } from "./errors.js";
import { wajibLogin } from "./middleware/auth.js";
import accounts from "./routes/accounts.js";
import audit from "./routes/audit.js";
import auth from "./routes/auth.js";
import dashboard from "./routes/dashboard.js";
import demoSql from "./routes/demo-sql.js";
import departments from "./routes/departments.js";
import employees from "./routes/employees.js";
import integrity from "./routes/integrity.js";
import payroll from "./routes/payroll.js";
import promotions from "./routes/promotions.js";
import reports from "./routes/reports.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

// Boleh dibuka tanpa login
app.get("/api/health", async (req, res) => {
  const mulai = performance.now();
  const [baris] = await query("SELECT CURRENT_USER() AS akun, VERSION() AS mysql, DATABASE() AS basis_data");
  res.json({ data: { ...baris, queryMs: Math.round(performance.now() - mulai) } });
});
app.use("/api/auth", auth);

// Mulai dari sini wajib login
app.use("/api", wajibLogin);
app.use("/api/accounts", accounts);
app.use("/api/audit-logs", audit);
app.use("/api/dashboard", dashboard);
app.use("/api/demo-sql", demoSql);
app.use("/api/departments", departments);
app.use("/api/employees", employees);
app.use("/api/integrity", integrity);
app.use("/api/payroll", payroll);
app.use("/api/promotions", promotions);
app.use("/api/reports", reports);

app.use((req, res) => res.status(404).json({ error: "Alamat tidak ditemukan" }));

// Semua kesalahan berakhir di sini. Detail teknis hanya tampil di terminal.
app.use((err, req, res, next) => {
  if (err instanceof Gagal) return res.status(err.status).json({ error: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Format data tidak valid" });
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server" });
});

const port = Number(process.env.PORT ?? 3000);
// 127.0.0.1: hanya bisa dibuka dari laptop sendiri
app.listen(port, "127.0.0.1", (err) => {
  if (err) throw err;
  console.log(`Backend JINKYU berjalan di http://localhost:${port}`);
});