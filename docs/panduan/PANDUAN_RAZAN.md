# Panduan Razan: Backend, Kepegawaian, dan SQL Injection

JINKYU 人給 · Repo: https://github.com/DewehGemink/tubes-sebede

Panduan ini berisi langkah lengkap untuk **Putaran 1 (fondasi)**. Aturan umum dan pembagian file ada di `docs/PEMBAGIAN_TUGAS.md`.

| Putaran | Yang kamu kerjakan |
| --- | --- |
| **1 (sekarang)** | Kerangka backend, sambungan web, memecah `Admin.tsx` |
| **2** | Pegawai, departemen, laporan dan beranda, demo SQL Injection |
| **3** | Tahap 4: stress test JMeter |
| **4** | Laporan, video, slide, latihan tanya jawab (bertiga) |

**Tugasmu di Putaran 1:**

1. Kerangka backend Express yang tersambung ke MySQL.
2. Sambungan web ke backend.
3. Memecah `Admin.tsx`, karena isinya 4 halaman milik 3 orang.

Kedua temanmu baru bisa mengerjakan fitur setelah bagian ini jadi. Kamu sendiri tidak perlu menunggu mereka.

## Bagian A. Siapkan laptop (sekali saja)

### A1. Pasang program

| Program | Versi | Cara cek |
| --- | --- | --- |
| Git | berapa saja | `git --version` |
| Laragon dengan MySQL | 8.0.18 ke atas | tombol **Start All**, lalu lihat versi MySQL-nya |
| Node.js | 22 ke atas | `node --version` |
| Python | 3.10 ke atas | `python --version` |
| VS Code | berapa saja | |

### A2. Perintah dijalankan di mana

| Jenis perintah | Tempat |
| --- | --- |
| `git`, `python`, `node`, `npm` | Terminal VS Code (PowerShell), dari folder utama repo |
| Perintah `mysql` yang memakai tanda `<` | Tombol **Terminal** di Laragon. PowerShell tidak mengenal `<` |
| `SELECT`, `SHOW`, `ALTER`, dan SQL lain | HeidiSQL (tombol **Database** di Laragon), tab Query, tekan F9 |

### A3. Ambil repo

Terima dulu undangan Collaborators dari Diksatya (cek email atau https://github.com/notifications). Lalu di PowerShell, pilih folder tempat menyimpan proyek:

```powershell
git clone https://github.com/DewehGemink/tubes-sebede.git
cd tubes-sebede
git config user.name "Nama Kamu"
git config user.email "email-akun-github-kamu"
```

Email harus sama dengan akun GitHub, supaya commit kamu terhitung sebagai kontribusi.

### A4. Pasang database

> **Hati-hati:** `employees.sql` menghapus database `employees` yang sudah ada di laptopmu. Kalau masih ada pekerjaan lama di sana, backup dulu.

Nyalakan MySQL di Laragon, lalu buka **Terminal** Laragon:

```bat
cd /d C:\laragon\tmp
git clone https://github.com/datacharmer/test_db.git
cd test_db
mysql -u root < employees.sql
```

Tunggu sampai selesai. Setelah itu, masih di Terminal Laragon, pindah ke folder repo. Ganti alamatnya sesuai laptopmu:

```bat
cd /d "D:\alamat\ke\tubes-sebede"
mysql -u root --default-character-set=utf8mb4 employees < database\perluas_ga1.sql
```

`perluas_ga1.sql` cukup dijalankan **sekali**. Kalau dijalankan dua kali akan muncul error karena tabelnya sudah ada.

Cek di HeidiSQL:

```sql
SELECT (SELECT COUNT(*) FROM employees.employees) AS pegawai,
       (SELECT COUNT(*) FROM employees.salaries)  AS gaji,
       (SELECT COUNT(*) FROM employees.titles)    AS jabatan;
```

Hasil yang benar: **300024, 2844047, 443308**.

### A5. Isi tabel payroll

Skripnya ada di `main` setelah pull request Diksatya digabung. **Kalau belum ada, lanjut saja ke Bagian B** dan kerjakan ini nanti.

```powershell
git switch main
git pull
python -m pip install pymysql
python database\generator\payroll.py
```

Hasil akhirnya `SELESAI: 1,449,247 baris`. Isinya sama persis di ketiga laptop. Untuk memastikan, `CHECKSUM TABLE employees.payroll;` di HeidiSQL harus menghasilkan **3930939388**.

---

## Bagian B. Kerangka backend

### B1. Buat branch

```powershell
git switch main
git pull
git switch -c razan/kerangka-backend
```

### B2. Pasang paket

Buat file `backend/package.json`:

```json
{
  "name": "jinkyu-backend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch --env-file=.env src/server.js",
    "start": "node --env-file=.env src/server.js"
  }
}
```

Lalu pasang semua paket yang dibutuhkan bertiga, supaya nanti tidak ada yang mengubah `package.json` bersamaan:

```powershell
cd backend
npm install express mysql2 bcrypt jsonwebtoken cookie-parser
cd ..
```

Kalau muncul peringatan `install-scripts` tentang `bcrypt`, abaikan. Paketnya tetap berfungsi.

### B3. Buat `backend/.env`

File ini tidak masuk Git. Diksatya yang membuat contohnya (`.env.example`), jadi kamu **jangan** commit file contoh itu.

```text
PORT=3000
DB_HOST=127.0.0.1
DB_NAME=employees
DB_USER=root
DB_PASSWORD=
DB_POOL_SIZE=10
JWT_SECRET=
AES_KEY=
```

`root` di sini **hanya sementara** sampai akun `app_backend` dari Diksatya digabung ke `main`.

### B4. Buat file inti

`backend/src/db.js`:

```javascript
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: Number(process.env.DB_POOL_SIZE ?? 10),
  charset: "utf8mb4",
  dateStrings: true, // tanggal tetap "2002-08-01", tidak bergeser karena zona waktu
  decimalNumbers: true, // DECIMAL dibaca sebagai angka, bukan teks
});

/** Query biasa. Selalu pakai tanda tanya: query("... WHERE emp_no = ?", [10001]) */
export async function query(sql, params = []) {
  const [hasil] = await pool.execute(sql, params);
  return hasil;
}

/**
 * Beberapa perubahan yang harus berhasil semua atau batal semua.
 * userId disimpan di @app_user_id supaya trigger audit tahu siapa pelakunya.
 */
export async function transaksi(userId, kerjakan) {
  const db = await pool.getConnection();
  try {
    await db.execute("SET @app_user_id = ?", [userId]);
    await db.beginTransaction();
    const hasil = await kerjakan(db);
    await db.commit();
    return hasil;
  } catch (err) {
    await db.rollback();
    throw err;
  } finally {
    // koneksi dipakai ulang orang lain, jadi identitasnya wajib dibersihkan
    await db.query("SET @app_user_id = NULL").catch(() => {});
    db.release();
  }
}
```

`backend/src/errors.js`:

```javascript
/** Kesalahan yang pesannya boleh dibaca pengguna: throw new Gagal(404, "Pegawai tidak ditemukan") */
export class Gagal extends Error {
  constructor(status, pesan) {
    super(pesan);
    this.status = status;
  }
}
```

`backend/src/middleware/auth.js`. Ini versi sementara. Setelah digabung, file ini milik Ilman:

```javascript
// SEMENTARA: semua orang dianggap admin supaya fitur lain bisa mulai dikerjakan.
// Ilman menggantinya dengan pemeriksaan login sungguhan di putaran 2.
import { Gagal } from "../errors.js";

export function wajibLogin(req, res, next) {
  req.user = { userId: null, username: "sementara", role: "admin" };
  next();
}

/** Contoh: router.post("/", wajibRole("admin", "hr_staff"), ...) */
export function wajibRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) throw new Gagal(403, "Anda tidak punya akses ke fitur ini");
    next();
  };
}
```

`backend/src/server.js`:

```javascript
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
```

### B5. Buat 11 file route yang masih kosong

Isi semuanya sama:

```javascript
import { Router } from "express";

const router = Router();

export default router;
```

Daripada membuat satu per satu, buat dulu `backend/src/routes/payroll.js` dengan isi di atas, lalu gandakan dari folder utama repo:

```powershell
foreach ($n in "promotions","integrity","auth","accounts","audit","demo-sql","employees","departments","reports","dashboard") { Copy-Item backend\src\routes\payroll.js "backend\src\routes\$n.js" }
```

### B6. Jalankan dan cek

```powershell
cd backend
npm run dev
```

Harus muncul `Backend JINKYU berjalan di http://localhost:3000`. Buka http://localhost:3000/api/health di browser. Hasilnya kira-kira:

```json
{"data":{"akun":"root@localhost","mysql":"8.0.30","basis_data":"employees","queryMs":15}}
```

Kalau membuka http://localhost:3000/api/payroll, muncul `Alamat tidak ditemukan`. Itu benar, karena isinya memang belum dibuat.

Matikan dengan **Ctrl + C**, lalu `cd ..`.

### B7. Sambungkan web ke backend

Di `frontend/vite.config.ts`, cari bagian `server: {`. Ada **dua** perubahan di dalamnya:

```ts
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '127.0.0.1',
      port: parseInt(process.env.PORT || '8443'),
      strictPort: true,
      proxy: { '/api': 'http://127.0.0.1:3000' },
```

- `0.0.0.0` diganti `127.0.0.1`, supaya aplikasi tidak bisa dibuka orang lain di Wi-Fi yang sama. Ini penting karena nanti ada halaman demo SQL Injection.
- `proxy` meneruskan semua alamat `/api` ke backend.

Lalu buat `frontend/src/app/api.ts`:

```ts
/** Semua permintaan ke backend lewat sini. Contoh: api<Slip[]>("/payroll?period=2002-08-01") */
export type Jawaban<T> = { data: T; page?: number; hasNext?: boolean; queryMs?: number };

export class ApiError extends Error {
  constructor(
    public status: number,
    pesan: string,
  ) {
    super(pesan);
  }
}

export async function api<T>(alamat: string, method = "GET", body?: unknown): Promise<Jawaban<T>> {
  const res = await fetch("/api" + alamat, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, "Server tidak bisa dihubungi");
  });
  const isi = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, isi.error ?? "Server tidak bisa dihubungi");
  return isi;
}
```

Uji dengan **dua terminal**. Terminal pertama:

```powershell
cd backend
npm run dev
```

Terminal kedua:

```powershell
cd frontend
npm install
npm run dev
```

Buka http://localhost:8443/api/health. Kalau hasilnya sama dengan B6, web sudah tersambung sampai ke MySQL. **Screenshot**, simpan sebagai `docs/screenshots/tahap3-01-web-ke-mysql.png`.

### B8. Commit dan pull request pertama

Dari folder utama repo:

```powershell
git add backend/package.json backend/package-lock.json backend/src
git commit -m "Tambah kerangka backend Express dengan koneksi MySQL"
git add frontend/vite.config.ts frontend/src/app/api.ts docs/screenshots
git commit -m "Sambungkan web ke backend lewat proxy"
git status
```

Di `git status`, file `.env` dan folder `node_modules` tidak boleh muncul. Lalu:

```powershell
git fetch
git merge origin/main
git push -u origin razan/kerangka-backend
```

Buka GitHub, klik **Compare & pull request**, pilih **Diksatya** sebagai reviewer. Setelah disetujui, pilih **Create a merge commit**.

---

## Bagian C. Pecah Admin.tsx

Kerjakan setelah pull request Bagian B digabung. **Usahakan cepat**, karena Ilman menunggu ini untuk mendesain 4 halaman tersebut. Jangan mengubah tampilannya, cukup dipindahkan.

```powershell
git switch main
git pull
git switch -c razan/pecah-admin
```

Buat 4 file baru di `frontend/src/app/`. **Salin** barisnya dari `Admin.tsx`, jangan dipotong, supaya nomor barisnya tidak bergeser. `Admin.tsx` baru dihapus di akhir.

| File baru | Baris di `Admin.tsx` | Baris fungsi utama menjadi |
| --- | --- | --- |
| `Audit.tsx` | 26 sampai 104 | tetap `export default function Audit()` |
| `Accounts.tsx` | 105 sampai 316 | `export default function Accounts()` |
| `SqlDemo.tsx` | 317 sampai 379 | `export default function SqlDemo()` (tadinya `Security`) |
| `Integrity.tsx` | 380 sampai 510 | `export default function Integrity()` |

Di baris paling atas tiap file, tambahkan import-nya.

`Audit.tsx`:

```tsx
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useApp, timestamp, type Log } from "./store";
import { Header, Modal, Table, useFilters } from "./ui";
```

`Accounts.tsx`:

```tsx
import { useState } from "react";
import { KeyRound, Pencil, Plus, Power, TriangleAlert } from "lucide-react";
import { useApp, roles, type User } from "./store";
import { Badge, Header, IconBtn, Modal, Save, Table, useFilters, useForm, required } from "./ui";
```

`SqlDemo.tsx`:

```tsx
import { useState } from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { useApp } from "./store";
import { Header, Table } from "./ui";
```

`Integrity.tsx`:

```tsx
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { CheckCircle2, CircleX, RefreshCw } from "lucide-react";
import { useApp, num, pause } from "./store";
import { Header, Modal, Table, type Column } from "./ui";
```

Ganti seluruh isi `frontend/src/app/routes.ts`:

```ts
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
```

Hapus `Admin.tsx`, lalu periksa:

```powershell
git rm frontend/src/app/Admin.tsx
cd frontend
npx tsc --noEmit
npm run build
cd ..
```

`tsc` yang benar tidak menampilkan apa-apa, dan build berakhir dengan `built in ...`. Jalankan webnya, lalu buka keempat halaman: Audit Log, Akun Pengguna, Demo SQL Injection, dan Integritas Data. Tampilannya harus sama seperti sebelum dipecah.

```powershell
git add frontend/src/app
git commit -m "Pecah Admin.tsx menjadi empat halaman terpisah"
git push -u origin razan/pecah-admin
```

Buka pull request, reviewer **Diksatya**.

---

## Bagian D. Penutup Putaran 1

Setelah pekerjaan Diksatya digabung ke `main`:

1. `git pull`, lalu jalankan langkah B2 sampai B4 di `docs/panduan/PANDUAN_DIKSATYA.md` di laptopmu. File-nya sudah ada di repo, tapi akunnya tetap harus dibuat di MySQL-mu sendiri.
2. Di `backend/.env`, ganti `DB_USER=root` menjadi `DB_USER=app_backend` beserta password-nya.
3. Buka `/api/health` lagi. `akun` harus menjadi `app_backend@localhost`. Screenshot sebagai `tahap3-02-bukan-root.png`.
4. Lengkapi bagian "Data, backend, dan frontend" di `README.md`. Hanya kamu yang mengubah README di putaran ini.

**Review punya Diksatya.** Kamu reviewer untuk `payroll`, akun MySQL, dan enkripsi NIK. Jalankan di laptopmu dulu, cocokkan checksum di langkah A5, baru tekan **Approve**.

---

## Yang harus kamu kuasai dari bagian ini

| Pertanyaan | Inti jawaban |
| --- | --- |
| Apa itu connection pool? | Sekumpulan koneksi yang dibuka sekali lalu dipakai bergantian, jadi tidak perlu membuka koneksi baru di setiap permintaan |
| Apa yang terjadi kalau semua koneksi sedang dipakai? | Permintaan berikutnya mengantre. Ini akan terlihat saat stress test di Tahap 4 |
| Apa gunanya `commit` dan `rollback` di `transaksi()`? | Kalau satu langkah gagal, semua perubahan dibatalkan, jadi data tidak setengah jadi |
| Kenapa memakai `execute` dan tanda tanya? | Nilai dikirim terpisah dari perintah SQL, jadi tidak bisa mengubah isi perintahnya |
| Kenapa `@app_user_id` dikosongkan lagi? | Koneksinya dipakai ulang. Kalau tidak dibersihkan, perubahan orang lain bisa tercatat atas nama yang salah |
| Bagaimana SQL Injection bisa terjadi? | Input disambung ke teks SQL, jadi MySQL membacanya sebagai perintah. Dengan prepared statement, input selalu dianggap data |
| Kenapa detail error tidak dikirim ke pengguna? | Pesan MySQL bisa membocorkan nama tabel dan kolom |

---

## Setelah Putaran 1

Mulai setelah ketiga bagian Putaran 1 digabung ke `main`. Kode langkah demi langkahnya menyusul.

**Putaran 2: fitur**

1. CRUD Pegawai: daftar dengan pencarian dan halaman, profil, tambah, ubah, hapus. Pegawai baru mengisi `employees`, `dept_emp`, `titles`, dan `salaries` dalam satu `transaksi()`.
2. CRUD Departemen. Departemen yang masih punya pegawai atau slip gaji tidak boleh dihapus.
3. Laporan gaji per departemen dan per bulan, dengan view di `views.sql`. Kabari Diksatya, karena view baru perlu `GRANT` di `security.sql`.
4. Beranda.
5. Demo SQL Injection: serangan yang sama berhasil di `/api/demo-sql/rentan` (teks disambung langsung) dan gagal di `/api/demo-sql/aman` (prepared statement). Simpan kode sebelum dan sesudahnya untuk laporan. Validasi input di backend berlaku untuk semua fitur.

Tampilannya sudah dibuat Ilman, jadi kamu fokus ke API dan menyambungkan datanya.

**Putaran 3: Tahap 4 (JMeter)**

- 4 skenario: login, cari slip gaji, laporan, dan promosi. Data uji diambil dari tabel besar lewat CSV Data Set.
- Load test, lalu stress test 10, 25, 50, 100, dan 200 pengguna, masing-masing minimal 2 menit.
- Hanya ke localhost.

## Kalau ada masalah

| Pesan | Penyebab dan solusi |
| --- | --- |
| `Can't connect to MySQL server` atau `ECONNREFUSED` ke port 3306 | MySQL belum menyala. Klik **Start All** di Laragon |
| `running scripts is disabled on this system` saat memakai `npm` | Ketik `npm.cmd` sebagai ganti `npm`, atau pakai Terminal Laragon |
| `The '<' operator is reserved for future use` | Perintah itu harus di Terminal Laragon, bukan PowerShell |
| `can't open file` atau `No such file or directory` | Terminal tidak berada di folder utama repo. Pindah dengan `cd` |
| `Access denied for user 'app_backend'` | `DB_PASSWORD` di `.env` beda dengan password di MySQL. Ulangi `ALTER USER` |
| `CONFLICT` saat `git merge` | Jangan ditebak. Hubungi pemilik file. Untuk membatalkan: `git merge --abort` |
