# Panduan Diksatya: Database, Penggajian, dan Backup & Recovery

JINKYU 人給 · Repo: https://github.com/DewehGemink/tubes-sebede

Kode generator `payroll` sudah jadi dan sudah kamu jalankan (1.449.247 baris, 0 baris yatim). Yang tersisa di Putaran 1: bukti dan pull request, lalu akun MySQL, akun login, dan enkripsi NIK.

| Putaran | Yang kamu kerjakan |
| --- | --- |
| **1 (sekarang)** | Fondasi database: `payroll`, akun MySQL aplikasi, akun login, NIK terenkripsi |
| **2** | Slip gaji, promosi, audit log, integritas data |
| **3** | **Tahap 5: Backup & Recovery** |
| **4** | Laporan, video, slide, latihan tanya jawab (bertiga) |

| Jenis perintah | Tempat |
| --- | --- |
| `git`, `python` | Terminal VS Code (PowerShell), dari folder `E:\TUBES SEBEDE\tubes-sebede` |
| Perintah `mysql` yang memakai tanda `<` | Tombol **Terminal** di Laragon |
| SQL | HeidiSQL, tab Query, tekan F9 |

---

## Bagian A. Bukti dan pull request payroll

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

Buka GitHub, klik **Compare & pull request**, pilih **Razan** sebagai reviewer. Setelah disetujui, pilih **Create a merge commit**.

**Dahulukan pull request ini**, karena Ilman dan Razan butuh `payroll.py` untuk mengisi database mereka.

### A5. Lindungi `main`

GitHub → **Settings → Rules → Rulesets → New branch ruleset**:

- Enforcement status: **Active**
- Target branches: **Include default branch**
- Centang **Require a pull request before merging**, Required approvals: **1**
- Centang **Block force pushes**

### A6. Review punya Razan dan Ilman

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

Untuk pull request tampilan dari Ilman: jalankan webnya, buka semua halaman sebagai Admin, Staf HR, dan Manajer, lalu pastikan tidak ada menu, kolom, atau isian yang hilang.

---

## Bagian B. Akun MySQL, akun login, dan NIK terenkripsi

Kerjakan setelah pull request Bagian A digabung.

### B1. Buat branch

```powershell
git switch main
git pull
git switch -c diksatya/akun-dan-nik
```

### B2. Buat akun MySQL `app_backend`

Buat file `database/security.sql`:

```sql
-- JINKYU 人給 - security.sql
-- Jalankan sebagai root. Password TIDAK ditulis di sini karena file ini masuk Git.

-- Akun khusus aplikasi. Password acak ini langsung diganti setelahnya.
CREATE USER IF NOT EXISTS 'app_backend'@'localhost' IDENTIFIED BY RANDOM PASSWORD;

-- Least privilege: hanya tabel dan operasi yang dipakai fitur aplikasi.
GRANT SELECT, INSERT, UPDATE, DELETE ON employees.employees   TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON employees.departments TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.dept_emp  TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.titles    TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.salaries  TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.app_users TO 'app_backend'@'localhost';
GRANT SELECT ON employees.dept_manager TO 'app_backend'@'localhost';
GRANT SELECT ON employees.payroll      TO 'app_backend'@'localhost';
-- Audit log hanya bisa ditambah dan dibaca, tidak bisa diubah atau dihapus.
GRANT SELECT, INSERT ON employees.audit_log TO 'app_backend'@'localhost';
```

Jalankan di **Terminal Laragon**, dari folder repo:

```bat
mysql -u root --default-character-set=utf8mb4 < database\security.sql
```

Akan muncul satu password acak. Abaikan, karena langsung kita ganti di HeidiSQL. Pilih password sendiri, huruf dan angka saja, minimal 12 karakter:

```sql
ALTER USER 'app_backend'@'localhost' IDENTIFIED BY 'ganti_dengan_passwordmu';
```

**Jangan tulis password ini di file yang masuk Git.** Tempatnya hanya di `backend/.env`.

### B3. Buat file konfigurasi

Buat `backend/.env.example`. File ini **masuk** Git sebagai contoh, tanpa isi rahasia:

```text
PORT=3000
DB_HOST=127.0.0.1
DB_NAME=employees
DB_USER=app_backend
DB_PASSWORD=
DB_POOL_SIZE=10
JWT_SECRET=
AES_KEY=
```

Salin menjadi `.env`, yaitu file asli yang **tidak masuk** Git:

```powershell
Copy-Item backend\.env.example backend\.env
```

Jalankan perintah ini **dua kali** untuk mendapat dua kode acak yang berbeda:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Buka `backend/.env`, lalu isi `DB_PASSWORD` dengan password dari B2, `JWT_SECRET` dengan kode pertama, dan `AES_KEY` dengan kode kedua.

Pastikan `.env` tidak terbaca Git. Perintah ini harus menampilkan `backend/.env`:

```powershell
git check-ignore backend/.env
```

> Kalau `AES_KEY` hilang atau diganti, NIK yang sudah terenkripsi tidak bisa dibaca lagi. Solusinya menjalankan skrip B4 dengan `--ulang`.

### B4. Isi akun login dan NIK

Buat file `database/generator/isi_akun_dan_nik.py`:

```python
"""Mengisi akun login aplikasi (bcrypt) serta NIK dan no HP pegawai (AES-256-CBC)."""
import argparse
import getpass
import os
import random
import time
from pathlib import Path

import bcrypt
import pymysql
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from dotenv import dotenv_values
from faker import Faker

ENV = Path(__file__).resolve().parents[2] / "backend" / ".env"
WILAYAH = ["357801", "357805", "351508", "352501", "327301", "317401", "337401", "347101", "517103", "127101"]
AWALAN_HP = ["0811", "0812", "0813", "0821", "0852", "0857", "0878", "0896"]
BATCH = 5000


def enkripsi(teks, kunci):
    """Hasil = IV acak 16 byte + ciphertext, jadi NIK yang sama pun hasilnya beda."""
    iv = os.urandom(16)
    isi = padding.PKCS7(128).padder()
    data = isi.update(teks.encode()) + isi.finalize()
    aes = Cipher(algorithms.AES(kunci), modes.CBC(iv)).encryptor()
    return iv + aes.update(data) + aes.finalize()


def dekripsi(data, kunci):
    aes = Cipher(algorithms.AES(kunci), modes.CBC(data[:16])).decryptor()
    isi = aes.update(data[16:]) + aes.finalize()
    buka = padding.PKCS7(128).unpadder()
    return (buka.update(isi) + buka.finalize()).decode()


def buat_nik(lahir, gender, terpakai):
    """Format NIK: 6 digit wilayah, tanggal lahir (perempuan +40), 4 digit urut."""
    hari = lahir.day + (40 if gender == "F" else 0)
    while True:
        nik = f"{random.choice(WILAYAH)}{hari:02d}{lahir:%m%y}{random.randint(1, 9999):04d}"
        if nik not in terpakai:
            terpakai.add(nik)
            return nik


def isi_akun(cur, sandi):
    fake = Faker("id_ID")
    Faker.seed(2002)
    akun = [("admin", "Andi Pratama", "admin"), ("rina.hr", "Rina Putri", "hr_staff"), ("manajer", "Budi Santoso", "manager")]
    akun += [(f"hr{i:02d}", f"{fake.first_name()} {fake.last_name()}"[:60], "hr_staff") for i in range(1, 31)]  # untuk JMeter
    for username, nama, role in akun:
        sandi_hash = bcrypt.hashpw(sandi.encode(), bcrypt.gensalt(10)).decode()
        cur.execute(
            """INSERT INTO app_users (username, full_name, password_hash, role) VALUES (%s, %s, %s, %s) AS baru
               ON DUPLICATE KEY UPDATE password_hash = baru.password_hash""",
            (username, nama, sandi_hash, role),
        )
    print(f"{len(akun)} akun login siap")


def isi_nik(cur, simpan, kunci):
    mulai = time.perf_counter()
    cur.execute("SELECT emp_no, birth_date, gender FROM employees ORDER BY emp_no")
    pegawai, terpakai = cur.fetchall(), set()
    cur.execute("CREATE TEMPORARY TABLE isian (emp_no INT PRIMARY KEY, nik VARBINARY(64), hp VARBINARY(64))")
    for i in range(0, len(pegawai), BATCH):
        baris = []
        for emp_no, lahir, gender in pegawai[i:i + BATCH]:
            hp = random.choice(AWALAN_HP) + f"{random.randint(0, 99999999):08d}"
            baris.append((emp_no, enkripsi(buat_nik(lahir, gender, terpakai), kunci), enkripsi(hp, kunci)))
        cur.execute("DELETE FROM isian")
        cur.executemany("INSERT INTO isian (emp_no, nik, hp) VALUES (%s, %s, %s)", baris)
        cur.execute("UPDATE employees e JOIN isian i USING (emp_no) SET e.nik_enc = i.nik, e.phone_enc = i.hp")
        simpan()
    print(f"{len(pegawai):,} NIK dan no HP terenkripsi dalam {time.perf_counter() - mulai:.1f} detik")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", default="employees")
    ap.add_argument("--password-root", default="")
    ap.add_argument("--ulang", action="store_true", help="timpa NIK dan no HP yang sudah ada")
    arg = ap.parse_args()

    kunci = bytes.fromhex(dotenv_values(ENV).get("AES_KEY") or "")
    if len(kunci) != 32:
        raise SystemExit(f"AES_KEY di {ENV} harus 64 karakter hex")
    sandi = getpass.getpass("Kata sandi untuk semua akun contoh (min. 8 karakter): ")
    if len(sandi) < 8:
        raise SystemExit("Kata sandi terlalu pendek")

    random.seed(2002)
    db = pymysql.connect(host="127.0.0.1", user="root", password=arg.password_root, database=arg.db, charset="utf8mb4")
    cur = db.cursor()
    isi_akun(cur, sandi)
    db.commit()

    cur.execute("SELECT COUNT(nik_enc) FROM employees")
    if cur.fetchone()[0] and not arg.ulang:
        print("NIK sudah terisi, dilewati. Tambahkan --ulang untuk menimpa.")
    else:
        isi_nik(cur, db.commit, kunci)

    cur.execute("SELECT nik_enc, phone_enc FROM employees WHERE emp_no = 10001")
    nik, hp = (dekripsi(x, kunci) for x in cur.fetchone())
    print(f"Uji dekripsi pegawai 10001: NIK {nik[:4]}********{nik[-4:]}, HP {hp[:4]}****{hp[-4:]}")
    db.close()


if __name__ == "__main__":
    main()
```

Jalankan:

```powershell
python -m pip install pymysql faker bcrypt cryptography python-dotenv
python database\generator\isi_akun_dan_nik.py
```

Kamu akan diminta mengetik kata sandi untuk akun contoh. Tulisannya memang tidak terlihat saat diketik. Hasil yang benar:

```text
33 akun login siap
300,024 NIK dan no HP terenkripsi dalam ... detik
Uji dekripsi pegawai 10001: NIK 3174********9242, HP 0811****6906
```

Akun yang dibuat: `admin` (admin), `rina.hr` (staf HR), `manajer` (manajer), dan `hr01` sampai `hr30` untuk uji beban JMeter nanti.

### B5. Buat modul enkripsi untuk backend

Buat file `backend/src/crypto.js`. Formatnya sama dengan skrip Python, jadi NIK yang dienkripsi Python bisa dibaca Node.js:

```javascript
// Enkripsi NIK dan no HP: AES-256-CBC, format simpan = IV 16 byte + ciphertext.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const kunci = Buffer.from(process.env.AES_KEY ?? "", "hex");
if (kunci.length !== 32) throw new Error("AES_KEY di .env harus 64 karakter hex");

export function enkripsi(teks) {
  const iv = randomBytes(16);
  const aes = createCipheriv("aes-256-cbc", kunci, iv);
  return Buffer.concat([iv, aes.update(teks, "utf8"), aes.final()]);
}

export function dekripsi(data) {
  if (!data) return null;
  const aes = createDecipheriv("aes-256-cbc", kunci, data.subarray(0, 16));
  return Buffer.concat([aes.update(data.subarray(16)), aes.final()]).toString("utf8");
}
```

### B6. Ambil bukti

Simpan screenshot di `docs/screenshots/`.

Di HeidiSQL sebagai root:

```sql
SHOW GRANTS FOR 'app_backend'@'localhost';

SELECT username, role, password_hash FROM employees.app_users LIMIT 5;

SELECT emp_no, first_name, HEX(nik_enc) AS nik_terenkripsi
FROM employees.employees LIMIT 5;
```

Lalu uji akunnya di **Terminal Laragon**:

```bat
mysql -u app_backend -p employees
```

Jalankan satu per satu. Yang pertama harus **berhasil**, tiga sisanya harus **ditolak** dengan `ERROR 1142`:

```sql
SELECT COUNT(*) FROM employees;
DELETE FROM audit_log WHERE log_id = 0;
UPDATE payroll SET allowance = 0 WHERE payroll_id = 0;
CREATE TABLE coba (id INT);
```

Pesan error penolakan ini dipakai lagi untuk bukti Tahap 6.

| Nama file | Isi |
| --- | --- |
| `tahap6-01-hak-akses-app-backend.png` | hasil `SHOW GRANTS` |
| `tahap6-02-kata-sandi-hash.png` | `password_hash` berawalan `$2b$10$` |
| `tahap6-03-nik-terenkripsi.png` | NIK berupa kode acak |
| `tahap6-04-akses-ditolak.png` | tiga pesan `ERROR 1142` |

### B7. Commit dan pull request

Pisahkan commit supaya riwayat kerjamu jelas:

```powershell
git add database/security.sql backend/.env.example
git commit -m "Tambah akun MySQL app_backend dengan hak akses minimum"
git add database/generator/isi_akun_dan_nik.py backend/src/crypto.js
git commit -m "Tambah akun login bcrypt dan enkripsi NIK AES-256"
git add docs/screenshots
git commit -m "Tambah bukti hak akses dan enkripsi"
```

Cek `git status`. File `.env` tidak boleh muncul. Lalu:

```powershell
git fetch
git merge origin/main
git push -u origin diksatya/akun-dan-nik
```

Buka GitHub, klik **Compare & pull request**, pilih **Razan** sebagai reviewer.

---

## Bagian C. Latihan sambil menunggu

Inilah SQL inti untuk fiturmu di Putaran 2. Kalau kamu sudah paham di HeidiSQL, membuat API-nya tinggal memindahkan.

### C1. Cari slip gaji dan efek index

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

### C2. Promosi dalam satu transaksi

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

### C3. Cek integritas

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
| Kenapa password di-hash tapi NIK dienkripsi? | Password hanya perlu dicocokkan, jadi tidak perlu bisa dibuka lagi. NIK harus bisa ditampilkan ke yang berhak, jadi harus bisa didekripsi |
| Kenapa pakai bcrypt, bukan SHA-256? | bcrypt sengaja lambat dan punya salt per akun, jadi menebak massal jauh lebih mahal |
| Apa gunanya IV? | Membuat NIK yang sama menghasilkan ciphertext berbeda, jadi polanya tidak terlihat |
| Kenapa kunci AES tidak disimpan di database? | Kalau database bocor beserta kuncinya, enkripsinya tidak ada gunanya |
| Kenapa aplikasi tidak memakai root? | Kalau aplikasi dibobol, penyerang hanya mendapat hak `app_backend`: tidak bisa menghapus tabel, mengubah slip gaji, atau menghapus audit log |
| Apa kelemahan enkripsi NIK? | NIK tidak bisa dicari dengan index biasa, dan siapa pun yang memegang kunci bisa membacanya |

---

## Setelah Putaran 1

Mulai setelah ketiga bagian Putaran 1 digabung ke `main`. Kode langkah demi langkahnya menyusul.

**Putaran 2: fitur**

1. `/api/payroll` dan halaman Slip Gaji.
2. `/api/promotions` dan halaman Promosi, memakai `transaksi()`.
3. `triggers.sql` untuk audit log (siapa, kapan, apa), lalu `/api/audit-logs` dan halaman Audit Log. Pelaku dibaca dari `@app_user_id`, yang diisi fungsi `transaksi()`.
4. `/api/integrity` dan halaman Integritas Data. Halaman itu masih menulis nama tabel `pay_slips`, harus diganti `payroll`.

**Putaran 3: Tahap 5 (Backup dan Recovery)**

1. Rencana: target RPO dan RTO beserta alasannya, lalu jadwal satu minggu yang memenuhi 3-2-1.
2. Full backup dengan `mysqldump --single-transaction --routines --triggers`, catat ukuran dan lamanya.
3. Tambah data baru, lalu simpan binary log-nya.
4. Simulasi bencana pada waktu yang dicatat, misalnya `DELETE` tanpa `WHERE`.
5. Restore full backup, lalu PITR dengan `mysqlbinlog` sampai tepat sebelum kesalahan.
6. Buktikan jumlah baris dan `CHECKSUM TABLE` sama seperti sebelum bencana.
7. Bandingkan RTO sebenarnya dengan target.
8. Skrip backup terjadwal di Task Scheduler, yang juga menghapus backup lama.

Binlog di laptopmu sudah aktif, formatnya `ROW`, dan disimpan 30 hari.
