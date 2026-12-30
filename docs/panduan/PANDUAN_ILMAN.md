# Panduan Ilman: Jalur Keamanan

JINKYU 人給 · Repo: https://github.com/DewehGemink/tubes-sebede

Panduan ini berisi langkah lengkap untuk **Putaran 1 (fondasi)**. Aturan umum dan pembagian file ada di `docs/PEMBAGIAN_TUGAS.md`.

**Tugasmu di Putaran 1:**

1. Akun MySQL `app_backend`, supaya aplikasi tidak memakai `root`.
2. Akun login aplikasi untuk 3 role, dengan kata sandi yang di-hash.
3. NIK dan no HP untuk 300.024 pegawai, dalam keadaan terenkripsi.

Kamu tidak perlu menunggu Razan atau Diksatya.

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

## Bagian B. Tugas Putaran 1

### B1. Buat branch

```powershell
git switch main
git pull
git switch -c ilman/akun-dan-nik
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
git push -u origin ilman/akun-dan-nik
```

Buka GitHub, klik **Compare & pull request**, pilih **Razan** sebagai reviewer.

### B8. Review punya Diksatya

Kamu reviewer untuk pull request generator `payroll`. Jalankan skripnya di laptopmu (langkah A5), cocokkan checksum-nya, baru tekan **Approve**.

---

## Yang harus kamu kuasai dari bagian ini

| Pertanyaan | Inti jawaban |
| --- | --- |
| Kenapa password di-hash tapi NIK dienkripsi? | Password hanya perlu dicocokkan, jadi tidak perlu bisa dibuka lagi. NIK harus bisa ditampilkan ke yang berhak, jadi harus bisa didekripsi |
| Kenapa pakai bcrypt, bukan SHA-256? | bcrypt sengaja lambat dan punya salt per akun, jadi menebak massal jauh lebih mahal |
| Apa gunanya IV? | Membuat NIK yang sama menghasilkan ciphertext berbeda, jadi polanya tidak terlihat |
| Kenapa kunci AES tidak disimpan di database? | Kalau database bocor beserta kuncinya, enkripsinya tidak ada gunanya |
| Kenapa aplikasi tidak memakai root? | Kalau aplikasi dibobol, penyerang hanya mendapat hak `app_backend`: tidak bisa menghapus tabel, mengubah slip gaji, atau menghapus audit log |
| Apa kelemahan enkripsi NIK? | NIK tidak bisa dicari dengan index biasa, dan siapa pun yang memegang kunci bisa membacanya |

---

## Setelah Putaran 1

Mulai setelah ketiga pull request Putaran 1 digabung ke `main`. Kode langkah demi langkahnya menyusul.

**Putaran 2: fitur**

1. Ganti isi `middleware/auth.js`. Razan membuat versi sementara yang menganggap semua orang admin, jadi **ini tugas pertamamu**.
2. Login dan logout. JWT disimpan di cookie `httpOnly`, supaya tidak bisa dibaca JavaScript.
3. Halaman Akun Pengguna: tambah akun, ubah role, nonaktifkan, reset kata sandi.
4. `triggers.sql` untuk audit log, lalu halaman Audit Log. Pelaku dibaca dari `@app_user_id`, yang diisi fungsi `transaksi()` buatan Razan.
5. Demo SQL Injection: versi rentan dan versi aman.

**Putaran 3: Tahap 6**

- Analisis minimal 3 ancaman CIA dan daftar subjek, akses, objek.
- Minimal 3 role MySQL dan 10 pengaturan akses, termasuk tingkat kolom dan satu `WITH GRANT OPTION`.
- Uji dua arah (berhasil dan ditolak), lalu skenario `REVOKE`.

## Kalau ada masalah

| Pesan | Penyebab dan solusi |
| --- | --- |
| `Can't connect to MySQL server` atau `ECONNREFUSED` ke port 3306 | MySQL belum menyala. Klik **Start All** di Laragon |
| `running scripts is disabled on this system` saat memakai `npm` | Ketik `npm.cmd` sebagai ganti `npm`, atau pakai Terminal Laragon |
| `The '<' operator is reserved for future use` | Perintah itu harus di Terminal Laragon, bukan PowerShell |
| `can't open file` atau `No such file or directory` | Terminal tidak berada di folder utama repo. Pindah dengan `cd` |
| `Access denied for user 'app_backend'` | `DB_PASSWORD` di `.env` beda dengan password di MySQL. Ulangi `ALTER USER` |
| `CONFLICT` saat `git merge` | Jangan ditebak. Hubungi pemilik file. Untuk membatalkan: `git merge --abort` |
