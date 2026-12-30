# Panduan Ilman: UI/UX serta Login & Hak Akses

JINKYU 人給 · Repo: https://github.com/DewehGemink/tubes-sebede

Aturan umum dan pembagian file ada di `docs/PEMBAGIAN_TUGAS.md`.

**Tugas utamamu adalah UI/UX seluruh web.** Bagian teknismu satu topik: **siapa boleh masuk, dan boleh melakukan apa** (login di aplikasi, lalu hak akses di MySQL).

| Putaran | Yang kamu kerjakan |
| --- | --- |
| **1 (sekarang)** | UI/UX web |
| **2** | Login, role, dan halaman Akun Pengguna |
| **3** | Hak akses MySQL (RBAC) untuk Tahap 6 |
| **4** | Desain laporan dan slide, penyuntingan video. Isinya tetap ditulis bertiga |

Kamu bisa mulai sekarang tanpa menunggu siapa pun, karena web-nya sudah jalan dengan data contoh.

## Bagian A. Siapkan laptop (sekali saja)

Untuk UI/UX kamu hanya butuh Git, Node.js, dan VS Code. Laragon dan Python baru dipakai di Bagian C.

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

---

## Bagian B. UI/UX web

**Prinsipnya: simpel dan langsung paham.** Pemakainya staf HR biasa dan dosen yang melihat demo beberapa menit, bukan analis bisnis.

- Satu halaman, satu tujuan. Tombol utama cukup satu per halaman.
- Angka ditampilkan di kartu atau tabel. Grafik yang boleh hanya **batang mendatar sederhana** (komponen `Bars` yang sudah ada). Tidak ada grafik garis, lingkaran, bertumpuk, atau berpola.
- Kalau sebuah hiasan tidak membantu orang membaca data, buang saja.

**Yang bebas kamu ubah:** warna, font, ukuran, jarak, bentuk tombol dan kartu, ikon, tata letak tiap halaman.

**Yang harus tetap:** nama menu dan alamat halaman, isi kolom tabel, isian form, hak akses tiap role, dan nama JINKYU 人給.

Alur tiap layar ada di `docs/PRD-UX.md`. Pakai itu sebagai acuan alur, dengan pengecualian: aturan "hanya hitam putih" sudah **tidak berlaku**, begitu juga grafik garis, grafik bertumpuk, dan filter Slip Gaji yang panjang.

> Boleh merancang dulu di Figma, tapi hasilnya diterapkan ke kode yang ada. **Jangan mengganti folder `frontend` dengan ekspor baru dari Figma Make**, karena pekerjaan Razan akan ikut hilang.

### B1. Buat branch dan jalankan web

```powershell
git switch main
git pull
git switch -c ilman/ui-ux
cd frontend
npm install
npm run dev
```

Buka http://localhost:8443. Setiap kali file disimpan, tampilan di browser langsung berubah. Biarkan terminal ini menyala dan buka terminal baru untuk perintah lain.

Di kiri bawah ada menu **Pratinjau layar** untuk melihat tampilan tiap role dan keadaan kosong atau error. Pakai itu untuk mengecek desainmu. Menunya baru dihapus di Putaran 2.

### B2. Satukan semua warna

Sekarang warna tersebar di lebih dari 100 tempat di `index.css`. Skrip ini mengumpulkannya menjadi 10 variabel, jadi kamu cukup mengubah warna di satu tempat.

Buat file `frontend/satukan-warna.mjs`:

```javascript
// Dipakai SEKALI: mengganti warna yang tersebar di index.css dengan variabel.
import { readFileSync, writeFileSync } from "node:fs";

const file = "src/index.css";
let css = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
if (css.includes("--utama:")) throw new Error("Warna sudah disatukan, skrip ini cukup sekali");

const token = `:root {
  --utama: #111; /* tombol utama, menu aktif, logo */
  --utama-hover: #333;
  --teks-di-utama: #fff; /* tulisan di atas warna utama */
  --bahaya: #151515; /* tombol hapus */
  --teks: #151515;
  --teks-redup: #606060; /* keterangan kecil */
  --latar: #f8f8f8; /* latar halaman */
  --permukaan: #fff; /* kartu, tabel, sidebar */
  --lembut: #f4f4f4; /* hover, header tabel, kotak info */
  --garis: #ddd;
}
`;

const terang = (hex) => parseInt(hex.length === 4 ? hex[1] + hex[1] : hex.slice(1, 3), 16);
function pilih(prop, warna) {
  const hex = warna === "white" ? "#fff" : warna === "black" ? "#000" : warna;
  if (hex.length !== 4 && hex.length !== 7) return warna; // bayangan transparan dibiarkan
  const t = terang(hex);
  if (prop === "color") return t > 200 ? "var(--teks-di-utama)" : t < 0x4c ? "var(--teks)" : "var(--teks-redup)";
  if (prop === "background") {
    if (hex === "#f8f8f8") return "var(--latar)";
    if (t === 255) return "var(--permukaan)";
    return t > 200 ? "var(--lembut)" : t === 0x33 ? "var(--utama-hover)" : "var(--utama)";
  }
  return t > 0x80 ? "var(--garis)" : "var(--utama)"; // border, outline, accent-color
}

let jumlah = 0;
css = css.replace(
  /^(\s*)(color|background|accent-color|outline|border[a-z-]*):([^;]*)(#[0-9a-fA-F]{3,8}|\bwhite\b|\bblack\b)/gm,
  (semua, spasi, prop, tengah, warna) => {
    const baru = pilih(prop, warna);
    if (baru !== warna) jumlah++;
    return `${spasi}${prop}:${tengah}${baru}`;
  },
);
css = css.replace(/(\.danger \{\n\s*border: 2px solid )var\(--utama\)/, "$1var(--bahaya)");
css = css.replace("@layer base {", token + "@layer base {");
writeFileSync(file, css);
console.log(`${jumlah} warna sekarang diatur dari :root di ${file}`);
```

Jalankan **sekali** dari folder `frontend`, lalu hapus skripnya:

```powershell
node satukan-warna.mjs
Remove-Item satukan-warna.mjs
```

Hasil yang benar: `110 warna sekarang diatur dari :root di src/index.css`. Tampilan web hampir tidak berubah, dan itu memang benar.

### B3. Tentukan gaya visual

Buka `frontend/src/index.css`, cari `:root {`. Contoh mengganti tema hitam menjadi biru:

```css
  --utama: #1d4ed8;
  --utama-hover: #1e40af;
  --bahaya: #b91c1c;
```

Simpan, lalu lihat browser. Tombol, menu aktif, logo, dan grafik langsung ikut berubah.

Setelah warnanya pas, lanjut ke bagian lain di file yang sama: `button` (tombol), `input` (isian form), `table` (tabel), `.card` (kartu), `aside` dan `nav a` (menu samping). Komponen yang dipakai semua halaman ada di `ui.tsx`.

Aturan yang perlu dijaga:

- Kontras tulisan minimal 4,5 : 1. Cek di https://webaim.org/resources/contrastchecker/
- Status tidak dibedakan dengan warna saja. Tulisannya (Aktif, Menunggu, Dibatalkan) harus tetap ada.
- Garis fokus (`:focus-visible`) jangan dihapus, karena dipakai saat menekan Tab.

### B4. Sederhanakan halaman yang rumit

**Beranda (`Home.tsx`)**: grafik garis diganti batang sederhana.

1. Hapus seluruh fungsi `LineChart` (dari `export function LineChart({` sampai tepat sebelum `export function Bars(`).
2. Hapus baris `const [range, choose] = useState(6);`.
3. Ganti isi `<div className="card chart-panel">` menjadi:

```tsx
            <div className="card chart-panel">
              <h2 className="mb-5">Total gaji bersih per bulan (USD)</h2>
              <Bars values={periods.map((p, i) => ({ title: p, value: totals[i] }))} />
            </div>
```

4. Rapikan import: hapus baris `import { useState } from "react";`, hapus `ChevronDown` dari `lucide-react`, lalu ganti import dari `./store` menjadi:

```tsx
import { num, periods, timestamp, totals, useApp } from "./store";
```

**Detail pegawai (`Employees.tsx`)**: di tab Riwayat gaji, tabelnya sudah cukup.

1. Hapus kartu `<div className="card padded">` yang berjudul "Gaji pokok tahunan (USD)" beserta `<LineChart ... />` di dalamnya.
2. Hapus baris `const pay = [...r.pay].reverse();`.
3. Hapus baris `import { LineChart } from "./Home";`.

**Laporan (`Reports.tsx`)**: grafik 9 pola bertumpuk diganti batang sederhana.

1. Hapus `const shades = [...]` dan seluruh fungsi `Pattern`.
2. Di bawah `{tab === 0 ? (`, ganti seluruh isi `<div className="card padded">` menjadi:

```tsx
            <div className="card padded">
              <h2 className="mb-5">Total gaji bersih (USD)</h2>
              <Bars values={range.map((p, i) => ({ title: p, value: sums[i] }))} />
            </div>
```

**Slip Gaji (`Payroll.tsx`)**: filternya cukup 3, yaitu nama atau nomor, departemen, dan periode.

1. Ganti baris `const { q, dept, min, max, status } = f.filters,` sampai tepat sebelum `const rows = summary` menjadi:

```tsx
  const { q, dept, periode } = f.filters,
    summary = [q, dept, periode].filter(Boolean).join(" · ");
```

2. Isi `.filter((r) => ...)` yang memeriksa `selected`, `min`, `max`, dan `status` menjadi:

```tsx
        .filter(
          (r) =>
            !periode || r.period === periode,
        )
```

3. Hapus pemeriksaan `if (f.v.min && f.v.max ...)` beserta baris `return setWarn(...)` di bawahnya.
4. Hapus isian `min`, `max`, `status`, dan seluruh `<fieldset>` periode. Gantinya satu baris:

```tsx
          {f.input("periode", "Periode", periods)}
```

**Judul tab browser**: di `frontend/.figma/make/site.json`, tambahkan baris pertama ini di dalam kurung kurawal, lalu matikan dan jalankan ulang `npm run dev`:

```json
  "title": "JINKYU 人給",
```

Periksa hasilnya dari folder `frontend`:

```powershell
npx tsc --noEmit --noUnusedLocals
```

Yang benar tidak menampilkan apa-apa. Kalau muncul nama yang `never read`, hapus dari baris import.

### B5. Rapikan halaman satu per satu

Kerjakan berurutan, satu commit per baris:

- [ ] Login dan kerangka (menu samping, bagian atas): `Shell.tsx`
- [ ] Beranda: `Home.tsx`
- [ ] Pegawai dan Departemen: `Employees.tsx`
- [ ] Slip Gaji: `Payroll.tsx`
- [ ] Promosi: `Promotion.tsx`
- [ ] Laporan: `Reports.tsx`
- [ ] **Setelah pull request `razan/pecah-admin` digabung:** `Audit.tsx`, `Accounts.tsx`, `SqlDemo.tsx`, `Integrity.tsx`

**Jangan mengubah `Admin.tsx`.** Razan sedang memecahnya menjadi 4 file, jadi perubahanmu di sana akan hilang.

Cek tiap halaman untuk role Admin, Staf HR, dan Manajer, dan pastikan masih rapi di lebar layar 1366 px.

### B6. Commit dan pull request

Dari folder utama repo:

```powershell
git add frontend
git status
git commit -m "Satukan warna dan perbarui gaya tampilan"
git fetch
git merge origin/main
git push -u origin ilman/ui-ux
```

Buka GitHub, klik **Compare & pull request**, pilih **Diksatya** sebagai reviewer. Lampirkan screenshot sebelum dan sesudah.

Jangan menunggu semua halaman selesai. Buat pull request pertama begitu B2 sampai B4 jadi, lalu halaman lain menyusul di branch berikutnya, misalnya `ilman/ui-pegawai`. Dengan begitu temanmu cepat memakai tampilan baru.

---

## Bagian C. Pasang database

Kerjakan sebelum Putaran 1 ditutup. Kamu membutuhkannya untuk Putaran 2 dan untuk me-review pekerjaan teman.

### C1. Pasang database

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

### C2. Isi tabel payroll

Skripnya ada di `main` setelah pull request Diksatya digabung. Kalau belum ada, tunggu sebentar.

```powershell
git switch main
git pull
python -m pip install pymysql
python database\generator\payroll.py
```

Hasil akhirnya `SELESAI: 1,449,247 baris`. Isinya sama persis di ketiga laptop. Untuk memastikan, `CHECKSUM TABLE employees.payroll;` di HeidiSQL harus menghasilkan **3930939388**.

### C3. Akun MySQL, akun login, dan NIK

Setelah pekerjaan Diksatya digabung, jalankan langkah **B2 sampai B4** di `docs/panduan/PANDUAN_DIKSATYA.md` di laptopmu. File-nya sudah ada di repo, jadi kamu tinggal menjalankan, tidak perlu membuat ulang.

---

## Yang harus kamu kuasai dari bagian ini

| Pertanyaan | Inti jawaban |
| --- | --- |
| Kenapa web tidak menampilkan total halaman? | Menghitung semua baris dari 1,4 juta slip itu mahal. Web cukup tahu apakah masih ada halaman berikutnya |
| Kenapa filter Slip Gaji hanya 3? | Sesuai kebutuhan pengguna, dan pasangan departemen + periode punya index sendiri, jadi cepat |
| Kenapa menu yang dilarang disembunyikan, dan apakah itu cukup? | Supaya pengguna tidak bingung. Tapi itu tidak cukup: backend tetap harus menolak, karena alamat API bisa dipanggil langsung |
| Apa beda login aplikasi dan akun MySQL? | Login aplikasi untuk orang (`app_users`). Akun MySQL untuk program dan admin database. Penjagaannya dua lapis |
| Kenapa token login disimpan di cookie `httpOnly`? | Supaya tidak bisa dibaca JavaScript kalau ada skrip jahat yang masuk ke halaman |
| Apa itu RBAC? | Izin diberikan ke role, lalu role diberikan ke user. Jadi izin tidak perlu diatur satu per satu untuk tiap orang |

---

## Setelah Putaran 1

Mulai setelah ketiga bagian Putaran 1 digabung ke `main`. Kode langkah demi langkahnya menyusul.

**Putaran 2: login dan akun**

1. Ganti isi `middleware/auth.js`. Razan membuat versi sementara yang menganggap semua orang admin, jadi **ini tugas pertamamu**.
2. Login dan logout dengan bcrypt dan JWT di cookie `httpOnly`.
3. Halaman Akun Pengguna: tambah akun, ubah role, nonaktifkan, reset kata sandi.
4. Hapus menu **Pratinjau layar**, karena role sudah ditentukan oleh login sungguhan.

Di putaran ini isi tiap halaman dipegang pemilik fiturnya. Kalau ada tampilan yang perlu dirapikan, ubah lewat `index.css` atau `ui.tsx`, atau kabari pemiliknya.

**Putaran 3: hak akses MySQL**

- Analisis singkat minimal 3 ancaman berdasarkan CIA (kerahasiaan, integritas, ketersediaan).
- 3 role MySQL dan minimal 10 pengaturan akses, termasuk tingkat kolom dan satu `WITH GRANT OPTION`.
- View untuk menyembunyikan kolom sensitif.
- Uji dua arah (berhasil dan ditolak), lalu satu skenario `REVOKE`.
- Tabel subjek, akses, objek. Bentuknya mirip Group Assignment #2, jadi kalian sudah pernah mengerjakannya.

## Kalau ada masalah

| Pesan | Penyebab dan solusi |
| --- | --- |
| `Can't connect to MySQL server` atau `ECONNREFUSED` ke port 3306 | MySQL belum menyala. Klik **Start All** di Laragon |
| `running scripts is disabled on this system` saat memakai `npm` | Ketik `npm.cmd` sebagai ganti `npm`, atau pakai Terminal Laragon |
| `The '<' operator is reserved for future use` | Perintah itu harus di Terminal Laragon, bukan PowerShell |
| `can't open file` atau `No such file or directory` | Terminal tidak berada di folder utama repo. Pindah dengan `cd` |
| `Access denied for user 'app_backend'` | `DB_PASSWORD` di `.env` beda dengan password di MySQL. Ulangi `ALTER USER` |
| `CONFLICT` saat `git merge` | Jangan ditebak. Hubungi pemilik file. Untuk membatalkan: `git merge --abort` |
