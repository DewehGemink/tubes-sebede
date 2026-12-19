# PRD Tugas Besar Sistem Basis Data: JINKYU 人給, Sistem Kepegawaian & Penggajian

Versi 19 Desember 2026. Versi yang bisa dikomentari: [PRD di Claude](https://claude.ai/artifact/GNU8ZcaP9faQnXqpsRXkKC).

## Ringkasan proyek

Kelompok membangun aplikasi web kepegawaian dan penggajian di atas MySQL 8 dengan satu tabel buatan sendiri berisi sekitar 1,4 juta baris. Aplikasi ini menjadi bahan untuk membuktikan empat hal yang diminta panduan: desain yang benar, tahan beban (JMeter), bisa dipulihkan (backup dan PITR), dan aman (RBAC, enkripsi, anti SQL Injection).

**Nama aplikasi: JINKYU (人給).** Nama ini gabungan dua kata Jepang, *jinji* (人事, kepegawaian) dan *kyūyo* (給与, gaji), sesuai dua isi utama aplikasi. Dalam deskripsi kasus, JINKYU dipakai bagian SDM **PT Hikari Karya** (*hikari* 光 = cahaya), perusahaan fiktif dengan sekitar 300 ribu pegawai di 9 departemen.

Proyek ini adalah lanjutan Group Assignment #1 (Indexing Project). Database `employees` dari datacharmer/test_db yang dipakai di GA#1 dipertahankan, lalu diperluas dengan tabel baru `payroll` (slip gaji bulanan), `app_users`, dan `audit_log`.

- Mata kuliah: Sistem Basis Data (CAK2CAB3), kelas IF-05-04
- Kelompok: Ilman Baruna (108072500147), Razan Mahardhika (108072500084), I Made Diksatya Wilwadarma (108072500069)
- Presentasi: offline, mulai minggu ke-14

## Tujuan dan kriteria sukses

Proyek dianggap selesai bila setiap tahap di panduan punya bukti berupa screenshot perintah dan hasilnya.

| Tahap panduan | Kriteria sukses |
| --- | --- |
| 1. Desain dan ERD | ERD 9 tabel lengkap dengan PK, FK, kardinalitas; `schema.sql` jalan tanpa error |
| 2. Data 1 juta baris | `payroll` >= 1.000.000 baris dari skrip generator; tidak ada baris yatim; waktu proses dan ukuran tabel tercatat |
| 3. Aplikasi | Login 3 role, CRUD 2 tabel, pencarian berpaginasi, transaksi promosi, halaman laporan; jalan dengan petunjuk di README |
| 4. Stress test | 4 skenario JMeter, load test + stress test 10 sampai 200 thread; usulan kriteria lulus: p95 < 2 detik dan error < 1% |
| 5. Backup dan recovery | Restore + PITR menghasilkan jumlah baris dan `CHECKSUM TABLE` sama dengan sebelum bencana; RTO terukur |
| 6. Keamanan | 3 role, >= 10 pengaturan akses, 1 REVOKE, kolom terenkripsi, password bcrypt, demo SQL Injection rentan vs aman, audit log |
| 7. Pengumpulan | Laporan PDF, repo Git dengan commit ketiga anggota, video <= 10 menit, slide |

## Pengguna dan role

Aplikasi punya tiga role. Role yang sama juga dibuat di MySQL dengan `CREATE ROLE` untuk Tahap 6.

| Role | Siapa | Yang bisa dilakukan | Informasi paling sering dicari |
| --- | --- | --- | --- |
| `admin` | Admin sistem / IT | Semua fitur, kelola akun aplikasi, lihat audit log | Siapa mengubah data apa dan kapan |
| `hr_staff` | Staf HR (operator) | CRUD pegawai dan departemen, cari slip gaji, proses promosi | Data pegawai, riwayat gaji dan jabatan |
| `manager` | Manajer departemen | Hanya membaca laporan ringkasan lewat VIEW, tanpa kolom sensitif | Total gaji per bulan, top 10 gaji, jumlah pegawai |

## Ruang lingkup

**Termasuk:**

- Aplikasi web lokal (frontend, backend, MySQL) yang dijalankan di laptop kelompok
- Data fiktif: tabel test_db + `payroll` hasil generator
- Uji beban JMeter terhadap backend di localhost
- Backup, simulasi bencana, dan recovery pada database 1 juta baris
- Pengamanan database dan aplikasi sesuai Tahap 6

**Tidak termasuk:**

- Deploy ke internet atau hosting publik
- Uji tampilan browser, uji penetrasi, serangan DoS
- Uji beban ke server pihak lain (LMS, kampus, Supabase, dan sejenisnya)
- JMeter terdistribusi dan soak test berjam-jam
- Fitur HR di luar kebutuhan tugas (cuti, absensi, rekrutmen)

## Desain data

Database terdiri dari 9 tabel: 6 tabel test_db yang dipertahankan dan 3 tabel baru. Tabel besar yang dibuat dengan generator adalah `payroll`.

| Tabel | Asal | Jenis | Baris | Isi dan perubahan |
| --- | --- | --- | --- | --- |
| `departments` | test_db | master | 9 | Daftar divisi |
| `employees` | test_db, diperluas | master | 300.024 | Ditambah kolom `nik_enc` dan `phone_enc` (AES), diisi skrip |
| `dept_emp` | test_db | transaksi | 331.603 | Riwayat penempatan pegawai di divisi |
| `dept_manager` | test_db | transaksi | 24 | Riwayat manajer divisi |
| `titles` | test_db | transaksi | 443.308 | Riwayat jabatan |
| `salaries` | test_db | transaksi | 2.844.047 | Riwayat gaji pokok |
| `payroll` | baru, generator | transaksi besar | ±1,4 juta | Slip gaji bulanan Maret sampai Agustus 2002 untuk pegawai aktif |
| `app_users` | baru | pendukung | puluhan | Akun login aplikasi, password bcrypt, role |
| `audit_log` | baru, diisi trigger | pendukung | bertambah | Siapa, kapan, tabel apa, nilai lama dan baru |

**Isi `payroll` per baris:** `payroll_id` (PK), `emp_no` (FK), `period` (bulan), `dept_no` (FK), `base_salary` (dari `salaries` yang aktif), `allowance`, `overtime_pay`, `deduction`, `net_pay`, `paid_at`, `status`. Nilai tunjangan, lembur, dan potongan dibuat bervariasi menurut jabatan dan departemen supaya distribusinya tidak seragam.

**Catatan periode:** tanggal di test_db berhenti di 2002, jadi periode payroll disesuaikan agar konsisten dengan riwayat gaji. Sekitar 240 ribu pegawai aktif × 6 bulan ≈ 1,4 juta baris.

## Fitur aplikasi

Semua fitur membaca dan menulis langsung ke MySQL lewat backend. Fitur di bawah ini juga menjadi endpoint yang diuji JMeter.

| Kode | Fitur | Role | Tabel | Catatan |
| --- | --- | --- | --- | --- |
| F1 | Login dan logout | semua | `app_users` | Password bcrypt, sesi lewat cookie/JWT |
| F2 | CRUD pegawai | admin, hr_staff | `employees` | NIK dan no HP dienkripsi saat simpan, didekripsi saat tampil |
| F3 | CRUD departemen | admin, hr_staff | `departments` | |
| F4 | Cari slip gaji | admin, hr_staff | `payroll` | Filter nama, departemen, periode, rentang gaji bersih; paginasi 20 baris per halaman |
| F5 | Promosi / kenaikan gaji | admin, hr_staff | `salaries`, `titles`, `audit_log` | Satu transaksi: tutup gaji dan jabatan lama, tambah yang baru; rollback jika gagal |
| F6 | Laporan | semua | VIEW atas `payroll` | Total gaji per bulan per departemen, top 10 gaji, jumlah pegawai per departemen |
| F7 | Audit log | admin | `audit_log` | Daftar perubahan data penting |
| F8 | Demo SQL Injection | admin (lokal) | `employees` | Endpoint versi rentan vs versi prepared statement, hanya untuk bukti Tahap 6 |

**Aturan konsistensi F5:** setiap pegawai harus selalu punya tepat satu gaji aktif dan satu jabatan aktif (`to_date = '9999-01-01'`), tanpa periode yang tumpang tindih. Aturan ini dicek setelah stress test.

## Kebutuhan non-fungsional

**Performa (Tahap 4)**

- Pencarian di tabel besar selalu memakai paginasi dan index; tidak pernah memuat 1 juta baris sekaligus
- Ukuran pool koneksi backend dicatat dan bisa diubah lewat `.env`, untuk analisis bottleneck
- Komposisi beban usulan: 60% pencarian, 20% laporan, 10% login, 10% promosi

**Backup dan recovery (Tahap 5)**

- Binary log menyala dengan format ROW
- Full backup `mysqldump --single-transaction --routines --triggers`, ditambah salinan binlog
- Target RPO dan RTO ditetapkan kelompok, lalu dibandingkan dengan hasil uji
- Aturan 3-2-1: laptop, disk/flashdisk eksternal, dan cloud drive kelompok
- Backup otomatis lewat Windows Task Scheduler dengan rotasi

**Keamanan (Tahap 6)**

- Aplikasi terhubung memakai akun `app_backend` dengan hak minimal, tidak pernah memakai `root`
- Kunci AES, password database, dan secret JWT disimpan di `.env` yang tidak masuk Git
- Semua query memakai prepared statement, kecuali endpoint demo yang sengaja rentan
- Validasi input di backend untuk setiap endpoint
- Trigger mencatat perubahan pada `employees`, `salaries`, dan `titles` ke `audit_log`

## Tools dan arsitektur

Semua tools gratis dan berjalan lokal di laptop. Setiap anggota perlu memasang tools di kelompok "Wajib semua" agar bisa menjalankan proyek dan menjawab pertanyaan saat presentasi.

| Kelompok | Tool | Versi | Dipakai untuk | Tahap |
| --- | --- | --- | --- | --- |
| Wajib semua | Laragon | 6.x | Paket server lokal: menyalakan MySQL, terminal, HeidiSQL | Semua |
| Wajib semua | MySQL (bawaan Laragon) | 8.0.30, InnoDB | Satu-satunya DBMS; menyimpan semua data | Semua |
| Wajib semua | HeidiSQL atau DBeaver | bawaan Laragon | Menjalankan SQL dan mengambil screenshot bukti | 1, 2, 5, 6 |
| Wajib semua | Git + GitHub | 2.x | Repositori kode; commit ketiga anggota harus terlihat | Semua |
| Wajib semua | Node.js + npm | 20 atau lebih baru | Menjalankan backend dan frontend | 3, 4, 6 |
| Wajib semua | Python + Faker + PyMySQL | 3.10 atau lebih baru | Skrip generator data `payroll` dan pengisi NIK/no HP | 2 |
| Wajib semua | VS Code | terbaru | Editor kode | Semua |
| Desain | draw.io (diagrams.net) | terbaru | ERD (Crow's Foot) dan diagram arsitektur | 1, 3 |
| Backend | Express | 4.x | Framework API backend | 3 |
| Backend | mysql2 | 3.x | Driver MySQL, connection pool, prepared statement | 3, 4, 6 |
| Backend | bcrypt | terbaru | Hash password pengguna aplikasi | 6 |
| Backend | jsonwebtoken / cookie | terbaru | Sesi login dan pengecekan role | 3, 6 |
| Backend | dotenv | terbaru | Membaca kunci AES dan password DB dari `.env` | 6 |
| Frontend | React + Vite | 18 / 5 | Antarmuka web sederhana | 3 |
| Uji beban | Apache JMeter | 5.6.x (butuh Java 8+) | Load test dan stress test endpoint backend | 4 |
| Uji beban | Java (JRE) | 8 atau lebih baru | Syarat menjalankan JMeter | 4 |
| Backup | mysqldump, mysqlbinlog | bawaan MySQL | Full backup, binlog, PITR | 5 |
| Backup | Windows Task Scheduler | bawaan Windows | Backup otomatis terjadwal + rotasi | 5 |
| Opsional | Docker Desktop | terbaru | `docker-compose up` agar dosen bisa menjalankan ulang | 3 |

**Yang tidak dipakai dan alasannya:** XAMPP berisi MariaDB, bukan MySQL 8. Supabase memakai PostgreSQL, dan uji beban ke server pihak lain dilarang panduan.

![Arsitektur aplikasi](arsitektur.png)

Browser dan JMeter hanya bicara dengan backend; hanya backend dan skrip generator yang menyentuh MySQL, dan backup keluar dari MySQL ke tiga lokasi.

## Struktur repositori

Satu repositori GitHub untuk seluruh proyek. File `.env` dan dump 1 juta baris tidak boleh masuk Git.

```text
tubes-sebede/
├── README.md            cara instal dan menjalankan
├── database/
│   ├── schema.sql       CREATE TABLE lengkap 9 tabel + constraint
│   ├── perluas_ga1.sql  memperluas database GA#1 tanpa mengubah data lama
│   ├── security.sql     role, GRANT, REVOKE, VIEW, akun aplikasi
│   ├── triggers.sql     trigger audit_log
│   └── generator/       skrip Python pembuat payroll dan NIK/no HP
├── backend/             Express + mysql2
├── frontend/            React + Vite
├── jmeter/              rencana .jmx, CSV data uji, hasil dan laporan HTML
├── backup/              skrip backup otomatis dan langkah PITR
└── docs/                PRD, ERD, diagram arsitektur, screenshot bukti
```

## Pembagian tugas dan urutan pengerjaan

Pembagian di bawah masih usulan dan disepakati di rapat kelompok. Setiap anggota tetap harus memahami seluruh bagian karena nilai individu diambil dari tanya jawab.

| Urutan | Fase | Penanggung jawab (usulan) | Hasil |
| --- | --- | --- | --- |
| 0 | Persiapan: Laragon, repo GitHub, library | Semua | MySQL menyala, repo siap, semua anggota bisa clone |
| 1 | Desain dan ERD | Diksatya | ERD 9 tabel, `schema.sql` |
| 2 | Data 1 juta baris | Diksatya | Skrip generator, bukti COUNT dan ukuran tabel |
| 3 | Backend | Diksatya | API F1 sampai F8 |
| 3 | Frontend | Ilman | Halaman login, pegawai, departemen, slip gaji, promosi, laporan |
| 4 | Keamanan (bersamaan dengan fase 3) | Ilman | `security.sql`, trigger, enkripsi, demo SQL Injection |
| 5 | Stress test JMeter | Razan | File `.jmx`, hasil load dan stress test, analisis |
| 6 | Backup dan recovery | Razan | Rencana RPO/RTO, bukti PITR, skrip backup otomatis |
| 7 | Laporan, video, slide | Semua | Berkas pengumpulan |

Fase 1, 2, dan 3 harus berurutan. Fase 4 berjalan bersamaan dengan fase 3. Fase 5 dan 6 baru bisa dimulai setelah aplikasi dan data 1 juta baris siap.

## Yang dikumpulkan

- [ ] Laporan PDF: semua tahap dengan bukti, analisis, kesimpulan, pembagian tugas, daftar pustaka
- [ ] Repositori Git: frontend, backend, `schema.sql`, generator, skrip backup, `.jmx`, README, commit ketiga anggota
- [ ] `docker-compose.yml` atau petunjuk instalasi di README
- [ ] Video demo maksimal 10 menit: aplikasi, JMeter, bencana dan recovery, uji keamanan
- [ ] Slide presentasi
- [ ] Dump contoh sekitar 1.000 baris (dump 1 juta baris tidak diunggah ke LMS)

## Risiko dan hal yang perlu disepakati

| Risiko | Dampak | Penanganan |
| --- | --- | --- |
| Banyak kelompok memakai test_db yang sama | Terdeteksi mirip saat pengecekan | Tabel `payroll`, fitur, dan laporan dibuat sendiri dengan generator kelompok |
| Total data sekitar 4 juta baris | Backup dan restore memakan beberapa menit | Dijadikan bahan analisis RTO; dump kecil untuk pemeriksaan |
| JMeter dan aplikasi di laptop yang sama | Hasil uji kurang akurat | Catat spesifikasi; jika memungkinkan JMeter di laptop anggota lain |
| Commit hanya dari satu anggota | Melanggar syarat repositori | Setiap anggota commit bagiannya sendiri dari akunnya |
| Mengubah tabel test_db asli | Data GA#1 rusak | Backup database `employees` sebelum ALTER |

**Perlu disepakati di rapat:**

- [ ] Tanggal presentasi minggu ke-14 dan tenggat internal per fase
- [ ] Pembagian tugas final
- [ ] Kriteria lulus stress test (usulan p95 < 2 detik, error < 1%)
- [ ] Target RPO dan RTO
- [x] Nama repositori GitHub: `DewehGemink/tubes-sebede` (sudah dibuat ulang)
- [x] Nama aplikasi dan perusahaan fiktif: JINKYU 人給, PT Hikari Karya
