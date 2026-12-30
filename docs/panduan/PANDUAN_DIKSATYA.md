# Panduan Diksatya: Jalur Penggajian

JINKYU 人給 · Repo: https://github.com/DewehGemink/tubes-sebede

Kode generator `payroll` sudah jadi dan sudah kamu jalankan (1.449.247 baris, 0 baris yatim). Yang tersisa di Putaran 1: **bukti, pull request, dan membuka jalan untuk Ilman dan Razan**.

| Jenis perintah | Tempat |
| --- | --- |
| `git`, `python` | Terminal VS Code (PowerShell), dari folder `E:\TUBES SEBEDE\tubes-sebede` |
| SQL | HeidiSQL, tab Query, tekan F9 |

---

## Bagian A. Selesaikan Putaran 1

### A1. Buka akses untuk teman

1. GitHub → repo → **Settings → Collaborators → Add people**. Undang Ilman dan Razan.
2. Gabungkan pull request `diksatya/panduan-tim`, supaya `docs/PEMBAGIAN_TUGAS.md` dan panduan di `docs/panduan/` ada di `main`.

### A2. Bukti Tahap 1

Jalankan satu per satu di HeidiSQL dan screenshot. Simpan di `docs/screenshots/`.

`tahap1-01-daftar-tabel.png`, harus ada 9 `BASE TABLE`:

```sql
USE employees;
SHOW FULL TABLES;
```

`tahap1-02-struktur-payroll.png`:

```sql
SHOW CREATE TABLE payroll;
```

`tahap1-03-daftar-fk.png`, harus 9 baris:

```sql
SELECT table_name, constraint_name, referenced_table_name, delete_rule
FROM information_schema.referential_constraints
WHERE constraint_schema = 'employees'
ORDER BY table_name;
```

`tahap1-04-constraint-menolak.png`. Kedua perintah ini **sengaja gagal**. Yang pertama ditolak `CHECK` (error 3819), yang kedua ditolak `FOREIGN KEY` (error 1452):

```sql
INSERT INTO payroll (emp_no, dept_no, period, base_salary)
VALUES (10001, 'd005', '2002-08-15', 5000);
```

```sql
INSERT INTO payroll (emp_no, dept_no, period, base_salary)
VALUES (999999, 'd005', '2002-09-01', 5000);
```

### A3. Bukti Tahap 2

`tahap2-01-waktu-generator.png`. Kalau terminal lamanya sudah tertutup, jalankan ulang lalu screenshot:

```powershell
python database\generator\payroll.py --ulang
```

`tahap2-02-jumlah-baris.png`, `payroll` harus 1.449.247:

```sql
SELECT 'departments' AS tabel, COUNT(*) AS baris FROM departments
UNION ALL SELECT 'employees', COUNT(*) FROM employees
UNION ALL SELECT 'dept_emp', COUNT(*) FROM dept_emp
UNION ALL SELECT 'dept_manager', COUNT(*) FROM dept_manager
UNION ALL SELECT 'titles', COUNT(*) FROM titles
UNION ALL SELECT 'salaries', COUNT(*) FROM salaries
UNION ALL SELECT 'payroll', COUNT(*) FROM payroll;
```

`tahap2-03-baris-yatim.png`, harus 0:

```sql
SELECT COUNT(*) AS baris_yatim
FROM payroll p
LEFT JOIN employees e ON e.emp_no = p.emp_no
LEFT JOIN departments d ON d.dept_no = p.dept_no
WHERE e.emp_no IS NULL OR d.dept_no IS NULL;
```

`tahap2-04-ukuran-tabel.png`:

```sql
ANALYZE TABLE payroll;
SELECT table_name, table_rows,
       ROUND(data_length/1024/1024, 1)  AS data_mb,
       ROUND(index_length/1024/1024, 1) AS index_mb
FROM information_schema.tables
WHERE table_schema = 'employees' AND table_type = 'BASE TABLE'
ORDER BY data_length + index_length DESC;
```

`tahap2-05-data-bervariasi.png`:

```sql
SELECT d.dept_name, COUNT(*) AS slip,
       ROUND(AVG(p.net_pay), 2) AS rata_bersih,
       ROUND(AVG(p.overtime_pay > 0) * 100, 1) AS persen_lembur
FROM payroll p
JOIN departments d ON d.dept_no = p.dept_no
WHERE p.period = '2002-08-01'
GROUP BY d.dept_name
ORDER BY slip DESC;
```

### A4. Commit dan pull request

Kamu sudah berada di branch `diksatya/generator-payroll`.

```powershell
git add database/generator/payroll.py
git commit -m "Tambah generator payroll 1,4 juta baris"
git add docs/screenshots
git commit -m "Tambah bukti Tahap 1 dan Tahap 2"
git fetch
git merge origin/main
git push -u origin diksatya/generator-payroll
```

Buka GitHub, klik **Compare & pull request**, pilih **Ilman** sebagai reviewer. Setelah disetujui, pilih **Create a merge commit**.

**Dahulukan pull request ini**, karena Ilman dan Razan butuh `payroll.py` untuk mengisi database mereka.

### A5. Lindungi `main`

GitHub → **Settings → Rules → Rulesets → New branch ruleset**:

- Enforcement status: **Active**
- Target branches: **Include default branch**
- Centang **Require a pull request before merging**, Required approvals: **1**
- Centang **Block force pushes**

### A6. Review punya Razan

Kamu reviewer untuk kerangka backend. Jalankan di laptopmu dulu:

```powershell
git fetch
git switch razan/kerangka-backend
```

Pasang dan jalankan mengikuti langkah B3 dan B6 di `PANDUAN_RAZAN.md`. Untuk paketnya cukup `npm install` di folder `backend`. Yang perlu dicek:

- [ ] `/api/health` menjawab dari MySQL.
- [ ] `.env` dan `node_modules` tidak ikut di pull request.
- [ ] Semua query memakai tanda tanya, bukan sambungan teks.
- [ ] Kamu bisa menjelaskan fungsi `transaksi()` di `db.js`, karena fitur promosimu akan memakainya.

---

## Bagian B. Latihan sambil menunggu

Inilah SQL inti untuk fiturmu di Putaran 2. Kalau kamu sudah paham di HeidiSQL, membuat API-nya tinggal memindahkan.

### B1. Cari slip gaji dan efek index

Slip gaji Development bulan Agustus, dari yang terbesar:

```sql
EXPLAIN ANALYZE
SELECT * FROM payroll
WHERE dept_no = 'd005' AND period = '2002-08-01'
ORDER BY net_pay DESC LIMIT 20;
```

Sekarang paksa MySQL mengabaikan index-nya:

```sql
EXPLAIN ANALYZE
SELECT * FROM payroll IGNORE INDEX (idx_payroll_dept_periode, idx_payroll_periode_net)
WHERE dept_no = 'd005' AND period = '2002-08-01'
ORDER BY net_pay DESC LIMIT 20;
```

Hasil uji di laptopmu: **di bawah 1 ms** dengan index, **740 sampai 804 ms** tanpa index. Di hasil kedua terlihat `Table scan`, artinya 1,4 juta baris dibaca semua.

Lalu coba halaman yang jauh:

```sql
EXPLAIN ANALYZE
SELECT * FROM payroll
WHERE dept_no = 'd005' AND period = '2002-08-01'
ORDER BY net_pay DESC LIMIT 20 OFFSET 50000;
```

Hasilnya sekitar **170 ms** walaupun memakai index, karena MySQL tetap membaca 50.020 baris lalu membuang 50.000. Karena itu halaman slip gaji nanti memakai tombol "berikutnya" yang melanjutkan dari baris terakhir, bukan `OFFSET`.

### B2. Promosi dalam satu transaksi

Diakhiri `ROLLBACK`, jadi datamu tidak berubah. Jalankan semuanya sekaligus:

```sql
START TRANSACTION;

-- Kunci pegawai ini. Promosi lain untuk orang yang sama harus menunggu.
SELECT emp_no FROM employees WHERE emp_no = 10002 FOR UPDATE;

-- Tutup gaji lama, buka gaji baru
UPDATE salaries SET to_date = CURDATE() WHERE emp_no = 10002 AND to_date = '9999-01-01';
INSERT INTO salaries (emp_no, salary, from_date, to_date)
VALUES (10002, 80000, CURDATE(), '9999-01-01');

-- Tutup jabatan lama, buka jabatan baru
UPDATE titles SET to_date = CURDATE() WHERE emp_no = 10002 AND to_date = '9999-01-01';
INSERT INTO titles (emp_no, title, from_date, to_date)
VALUES (10002, 'Senior Staff', CURDATE(), '9999-01-01');

-- Keduanya harus 1
SELECT
  (SELECT COUNT(*) FROM salaries WHERE emp_no = 10002 AND to_date = '9999-01-01') AS gaji_aktif,
  (SELECT COUNT(*) FROM titles   WHERE emp_no = 10002 AND to_date = '9999-01-01') AS jabatan_aktif;

ROLLBACK;
```

Pastikan kembali seperti semula (72527, Staff):

```sql
SELECT s.salary, t.title
FROM salaries s JOIN titles t ON t.emp_no = s.emp_no AND t.to_date = '9999-01-01'
WHERE s.emp_no = 10002 AND s.to_date = '9999-01-01';
```

Promosi kedua untuk orang yang sama di hari yang sama akan ditolak primary key `(emp_no, from_date)`. Aplikasi nanti menjawabnya dengan pesan 409, bukan error 500.

### B3. Cek integritas

Harus 0. Artinya tidak ada pegawai yang punya dua gaji aktif:

```sql
SELECT COUNT(*) AS pelanggar FROM (
  SELECT emp_no FROM salaries WHERE to_date = '9999-01-01'
  GROUP BY emp_no HAVING COUNT(*) > 1
) x;
```

Query ini juga dipakai setelah stress test, untuk membuktikan data tetap konsisten.

---

## Yang harus kamu kuasai dari bagian ini

| Pertanyaan | Inti jawaban |
| --- | --- |
| Bagaimana generator menjaga tidak ada baris yatim? | Nomor pegawai dan departemen diambil dari tabel yang sudah ada, lalu FK menolak kalau tetap ada yang salah |
| Kenapa insert per 5.000 baris? | Satu perintah dan satu commit untuk banyak baris, jadi bolak-balik ke MySQL dan penulisan log ke disk jauh berkurang |
| Kenapa `payroll` punya `dept_no` sendiri? | Slip harus mencatat departemen saat gaji dibayar. Kalau pegawai pindah, slip lama tidak boleh ikut berubah |
| Kenapa `net_pay` dihitung MySQL? | Supaya totalnya tidak mungkin beda dari komponennya, dan tetap bisa diberi index |
| Kenapa promosi harus satu transaksi? | Ada empat perubahan. Kalau berhenti di tengah, pegawai bisa kehilangan gaji aktif |
| Apa gunanya `FOR UPDATE`? | Mengunci baris pegawai, supaya dua promosi bersamaan tidak saling menimpa |

---

## Setelah Putaran 1

Mulai setelah ketiga bagian Putaran 1 digabung ke `main`. Kode langkah demi langkahnya menyusul.

**Putaran 2: fitur**

1. `/api/payroll` dan halaman Slip Gaji.
2. `/api/promotions` dan halaman Promosi, memakai `transaksi()`.
3. `/api/integrity` dan halaman Integritas Data. Halaman itu masih menulis nama tabel `pay_slips`, harus diganti `payroll`.

**Putaran 3: Tahap 5 (Backup dan Recovery)**

- Tentukan RPO dan RTO beserta alasannya, dan jadwal 3-2-1.
- Full backup, simulasi bencana, restore, lalu PITR dengan `mysqlbinlog`.
- Bandingkan jumlah baris dan `CHECKSUM TABLE` sebelum dan sesudah.
- Binlog di laptopmu sudah aktif, formatnya `ROW`, dan disimpan 30 hari.
