# JINKYU 人給: Sistem Informasi Kepegawaian dan Penggajian

Tugas Besar Sistem Basis Data. JINKYU (gabungan *jinji* 人事 = kepegawaian dan *kyūyo* 給与 = gaji) dipakai bagian SDM **PT Hikari Karya**, perusahaan fiktif dengan sekitar 300 ribu pegawai di 9 departemen.

Aplikasi web kepegawaian dan penggajian di atas **MySQL 8 (InnoDB)** dengan data besar (tabel `payroll` ±1,4 juta baris).
Lanjutan Group Assignment #1 (Indexing Project) yang memakai database `employees` dari [datacharmer/test_db](https://github.com/datacharmer/test_db).

Mata kuliah Sistem Basis Data (CAK2CAB3), Telkom University Surabaya, kelas IF-05-04.

| Nama | NIM |
| --- | --- |
| I Made Diksatya Wilwadarma | 108072500069 |
| Ilman Baruna | 108072500147 |
| Razan Mahardhika | 108072500084 |

## Stack

| Bagian | Teknologi |
| --- | --- |
| Database | MySQL 8.0.30 (Laragon), InnoDB |
| Generator data | Python + Faker + PyMySQL |
| Backend | Node.js + Express + mysql2 |
| Frontend | React + Vite |
| Uji beban | Apache JMeter 5.6.3 |
| Backup | mysqldump, binary log (PITR), Windows Task Scheduler |

## Struktur folder

```text
database/    schema.sql, perluas_ga1.sql, security.sql, triggers.sql, generator/
backend/     API Express
frontend/    antarmuka React
jmeter/      rencana uji .jmx, CSV data uji, hasil
backup/      skrip backup otomatis dan langkah recovery
docs/        ERD, diagram arsitektur, screenshot bukti
```

## Cara menjalankan

### 1. Database

Butuh MySQL 8.0.16 ke atas (constraint `CHECK` baru aktif mulai versi itu). Semua perintah dijalankan di **cmd** dari folder utama repo, bukan PowerShell, karena PowerShell tidak mengenal `<`.

1. Ambil dan muat database GA#1. Hati-hati, `employees.sql` menghapus database `employees` yang sudah ada.

   ```bat
   git clone https://github.com/datacharmer/test_db.git
   cd test_db
   mysql -u root < employees.sql
   cd ..
   ```

2. Perluas dengan tabel dan kolom tugas besar. Cukup dijalankan sekali.

   ```bat
   mysql -u root --default-character-set=utf8mb4 employees < database/perluas_ga1.sql
   ```

`database/schema.sql` berisi skema lengkap yang sama untuk database kosong. ERD ada di [docs/erd.png](docs/erd.png).

![ERD JINKYU](docs/erd.png)

### 2. Data, backend, dan frontend

_Dilengkapi setelah bagiannya selesai._
