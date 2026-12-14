# Tugas Besar Sistem Basis Data: Sistem Kepegawaian & Penggajian

Aplikasi web kepegawaian dan penggajian di atas **MySQL 8 (InnoDB)** dengan data besar (tabel `payroll` ±1,2 juta baris).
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
database/    schema.sql, security.sql, triggers.sql, generator/
backend/     API Express
frontend/    antarmuka React
jmeter/      rencana uji .jmx, CSV data uji, hasil
backup/      skrip backup otomatis dan langkah recovery
docs/        ERD, diagram arsitektur, screenshot bukti
```

## Cara menjalankan

_Akan dilengkapi setelah aplikasi selesai._
