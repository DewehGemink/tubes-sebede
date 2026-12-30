# Pembagian Tugas JINKYU 人給

Repo: https://github.com/DewehGemink/tubes-sebede

Setiap orang punya bidang utama sesuai kekuatannya, tapi **semua tetap memegang bagian teknis**. Nilai individu diambil dari tanya jawab, jadi ketiganya harus paham semuanya.

Dokumen ini menggantikan bagian "Pembagian tugas" di `docs/PRD.md`. Langkah per orang ada di `docs/panduan/`.

## 1. Siapa mengerjakan apa

| | Diksatya | Ilman | Razan |
| --- | --- | --- | --- |
| **Bidang utama** | Database, penggajian | UI/UX web | Backend, kepegawaian |
| **Putaran 1: fondasi** | `payroll` ±1,4 juta baris, akun MySQL `app_backend`, akun login, NIK/no HP terenkripsi | UI/UX seluruh web: gaya, tata letak, penyederhanaan halaman | Kerangka backend, sambungan web ke API, memecah `Admin.tsx` |
| **Putaran 2: fitur** | Slip gaji, promosi (transaksi), audit log, integritas data | Login, role, dan akun pengguna | Pegawai, departemen, laporan dan beranda, demo SQL Injection |
| **Putaran 3: pengujian** | **Tahap 5: Backup & Recovery** | Tahap 6: hak akses MySQL (RBAC), view, `REVOKE` | Tahap 4: stress test JMeter |
| **Putaran 4: pengumpulan** | Isi laporan bagiannya, latihan tanya jawab | sama, ditambah desain laporan, slide, dan penyuntingan video | sama |

**Putaran berikutnya baru dimulai setelah putaran sebelumnya selesai digabung ke `main`.** Di dalam satu putaran, ketiganya bisa bekerja bersamaan.

### Semua permintaan panduan dosen dan penanggung jawabnya

| Tahap | Yang diminta | Penanggung jawab | Putaran |
| --- | --- | --- | --- |
| 1 | Deskripsi kasus, ERD, `schema.sql` | Diksatya | Skema dan ERD sudah jadi, tinggal bukti |
| 2 | Data 1 juta baris, generator, ukuran tabel, waktu proses | Diksatya | 1 |
| 3 | Login dengan role berbeda | Ilman | 2 |
| 3 | CRUD minimal 2 tabel (pegawai, departemen) | Razan | 2 |
| 3 | Pencarian di tabel besar dengan paginasi (slip gaji) | Diksatya | 2 |
| 3 | Transaksi yang mengubah lebih dari satu tabel (promosi) | Diksatya | 2 |
| 3 | Halaman laporan | Razan | 2 |
| 3 | Diagram arsitektur, README cara menjalankan | Razan | Diagram sudah ada, README di putaran 1 |
| 4 | JMeter: 4 skenario, load test, stress test, analisis | Razan | 3 |
| 5 | **Backup & Recovery:** RPO/RTO, jadwal 3-2-1, full backup, simulasi bencana, PITR, backup terjadwal | Diksatya | 3 |
| 6 | Analisis ancaman CIA | Ilman | 3 |
| 6 | RBAC 3 role dan ≥10 hak akses, view, uji dua arah, `REVOKE` | Ilman | 3 |
| 6 | Aplikasi tidak memakai root, enkripsi NIK, hash kata sandi | Diksatya | 1 |
| 6 | SQL Injection rentan vs aman, validasi input | Razan | 2 |
| 6 | Audit log | Diksatya | 2 |
| 7 | Laporan PDF, video ≤10 menit, slide, dump contoh | Bertiga, desain oleh Ilman | 4 |

## 2. File milik siapa

Konflik Git terjadi kalau dua orang mengubah file yang sama. Jadi setiap orang hanya mengubah file miliknya.

| Folder | Diksatya | Ilman | Razan |
| --- | --- | --- | --- |
| `database/` | `generator/payroll.py`, `generator/isi_akun_dan_nik.py`, `security.sql`, `triggers.sql` | `rbac.sql` (role dan hak akses Tahap 6) | `views.sql` (view laporan) |
| `backend/src/routes/` | `payroll.js`, `promotions.js`, `audit.js`, `integrity.js` | `auth.js`, `accounts.js` | `employees.js`, `departments.js`, `reports.js`, `dashboard.js`, `demo-sql.js` |
| `backend/` lainnya | `src/crypto.js`, `.env.example` | `src/middleware/auth.js` | `src/server.js`, `src/db.js`, `src/errors.js`, `package.json` |
| `frontend/`, Putaran 1 | | `index.css`, `ui.tsx`, dan tampilan semua halaman, kecuali `Admin.tsx` | `Admin.tsx` (sampai selesai dipecah), `routes.ts`, `api.ts`, `vite.config.ts` |
| `frontend/`, Putaran 2 | `Payroll.tsx`, `Promotion.tsx`, `Audit.tsx`, `Integrity.tsx` | `index.css`, `ui.tsx`, `Shell.tsx` (ada Login), `Accounts.tsx` | `Employees.tsx`, `Reports.tsx`, `Home.tsx`, `SqlDemo.tsx` |
| Folder khusus | `backup/` | | `jmeter/` |

Di Putaran 1 halaman dipegang Ilman untuk tampilannya. Di Putaran 2 halaman berpindah ke pemilik fiturnya untuk disambungkan ke data asli.

**File bersama.** Kabari grup dulu sebelum mengubah: `schema.sql`, `store.tsx`, `ui.tsx`, `index.css`, `routes.ts`, `package.json`, `README.md`, `docs/PRD.md`.

Dua hal yang disiapkan Razan di putaran 1 supaya putaran 2 tidak bentrok:

1. Memecah `Admin.tsx`, karena sekarang berisi 4 halaman milik 3 orang, menjadi `Audit.tsx`, `Accounts.tsx`, `SqlDemo.tsx`, dan `Integrity.tsx`.
2. Membuat semua file di `backend/src/routes/` dalam keadaan kosong dan sudah terdaftar di `server.js`. Setelah itu tidak ada yang perlu mengubah `server.js` lagi.

## 3. Kesepakatan teknis

**Alamat API**

| Pemilik | Alamat |
| --- | --- |
| Diksatya | `/api/payroll`, `/api/promotions`, `/api/audit-logs`, `/api/integrity` |
| Ilman | `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/accounts` |
| Razan | `/api/health`, `/api/employees`, `/api/departments`, `/api/reports`, `/api/dashboard`, `/api/demo-sql/rentan`, `/api/demo-sql/aman` |

**Bentuk jawaban API**

```text
Sukses satu data : { "data": { ... } }
Sukses daftar    : { "data": [ ... ], "page": 1, "hasNext": true, "queryMs": 14 }
Gagal            : { "error": "Pesan yang bisa dibaca pengguna" }
Kode HTTP        : 200 baca/ubah, 201 tambah, 400 input salah, 401 belum login, 403 role salah, 404 tidak ada, 409 bentrok
```

**Isi `backend/.env`** (tidak pernah masuk Git, contohnya ada di `.env.example`)

```text
PORT=3000
DB_HOST=127.0.0.1
DB_NAME=employees
DB_USER=app_backend
DB_PASSWORD=
DB_POOL_SIZE=10
JWT_SECRET=
AES_KEY=            64 karakter hex (32 byte)
```

**Lainnya**

- **Web dibuat simpel.** Angka tampil di kartu atau tabel. Grafik yang boleh hanya batang mendatar sederhana (`Bars`).
- Login memakai JWT yang disimpan di cookie `httpOnly`.
- Razan membuat `middleware/auth.js` versi sementara (semua orang dianggap admin). Ilman wajib menggantinya sebagai tugas pertama Putaran 2.
- Perubahan ke lebih dari satu tabel memakai `transaksi(userId, ...)` dari `db.js`, supaya audit log tahu siapa pelakunya.
- Nama role: `admin`, `hr_staff`, `manager`.
- Tanggal "masih berlaku": `9999-01-01`.
- Periode gaji: Maret sampai Agustus 2002, selalu tanggal 1.
- `salaries.salary` adalah gaji per tahun, `payroll.base_salary` per bulan.
- Semua query memakai prepared statement (`?`), kecuali `/api/demo-sql/rentan`.
- Install paket memakai `npm`, bukan `pnpm` atau `yarn`.
- **Database tidak ikut Git.** Masing-masing punya MySQL sendiri di laptop. Perubahan struktur harus ditulis di file `.sql`, digabung ke `main`, lalu dijalankan ketiganya.

## 4. Cara kerja Git

### Sekali saja di awal

Diksatya: undang Ilman dan Razan di Settings → Collaborators. Lalu di Settings → Rules → Rulesets, lindungi `main`: wajib lewat pull request dengan 1 persetujuan, dan blokir force push.

Ilman dan Razan: terima undangan, lalu:

```bash
git clone https://github.com/DewehGemink/tubes-sebede.git
cd tubes-sebede
git config user.name "Nama Kamu"
git config user.email "email-yang-dipakai-di-github"
```

Email harus sama dengan email akun GitHub. Kalau beda, commit kalian tidak terhitung sebagai kontribusi di GitHub.

### Setiap mengerjakan satu tugas

Satu tugas = satu branch. Nama branch: `nama/tugas`, misalnya `ilman/login` atau `razan/crud-pegawai`.

```bash
# 1. Mulai dari main terbaru
git switch main
git pull
git switch -c ilman/login

# 2. Kerjakan, lalu simpan sedikit demi sedikit
git status
git add backend/src/routes/auth.js
git commit -m "Tambah endpoint login dengan bcrypt"

# 3. Sebelum push, ambil perubahan teman
git fetch
git merge origin/main

# 4. Kirim ke GitHub
git push -u origin ilman/login
```

Lalu buka GitHub → **Compare & pull request** → pilih reviewer → setelah disetujui, **Create a merge commit** → **Delete branch**.

### Aturan

1. Tidak ada yang push langsung ke `main`.
2. Tidak ada `git push --force`.
3. Pakai "Create a merge commit", bukan "Squash and merge", supaya semua commit tiap anggota tetap terlihat.
4. Branch kecil dan cepat digabung. Jangan menyimpan branch berhari-hari.
5. Commit harus dari akun yang mengerjakan. Jangan menitip commit.
6. Kalau muncul `CONFLICT`, hubungi pemilik file dan selesaikan berdua. Untuk membatalkan dulu: `git merge --abort`.
7. `.env`, `node_modules`, dan dump besar tidak boleh di-commit.

## 5. Supaya bertiga paham semuanya

**Review bergilir.** Yang me-review harus menjalankan kodenya di laptop sendiri, bukan hanya menekan Approve. Urutannya diputar supaya setiap orang pernah membaca semua jalur.

| Pull request dari | Putaran 1 | Putaran 2 | Putaran 3 |
| --- | --- | --- | --- |
| Diksatya | Razan | Ilman | Razan |
| Ilman | Diksatya | Razan | Diksatya |
| Razan | Diksatya | Diksatya | Ilman |

**Sesi tukar materi di akhir setiap putaran.** Pemilik mendemokan bagiannya. Setelah itu **orang lain** yang menjelaskan ulang dan mengulang langkahnya di laptop sendiri. Putaran dianggap selesai kalau kedua teman bisa menjelaskan tanpa melihat catatan.

**Pertanyaan latihan.** Setiap anggota harus bisa menjawab semuanya:

| Tahap | Pertanyaan |
| --- | --- |
| 1 | Kenapa `payroll` punya `dept_no` sendiri padahal sudah ada `dept_emp`? Apa beda PK, FK, UNIQUE, dan CHECK di skema ini? |
| 2 | Bagaimana generator menjaga agar tidak ada baris yatim? Kenapa insert per batch jauh lebih cepat? |
| 3 | Kenapa promosi harus satu transaksi? Apa yang terjadi kalau dua orang mempromosikan pegawai yang sama bersamaan? |
| 3 | Bagaimana cara tahu query memakai index? Kenapa tidak menampilkan total halaman? |
| 4 | Apa beda load test dan stress test? Apa arti p95? Di mana bottleneck-nya dan apa buktinya? |
| 5 | Apa beda RPO dan RTO? Kenapa restore full backup saja tidak cukup dan perlu binlog? |
| 6 | Kenapa password di-hash tapi NIK dienkripsi? Kenapa prepared statement menggagalkan SQL Injection? |
| 6 | Kenapa aplikasi tidak boleh memakai `root`? Apa efek `REVOKE` pada `WITH GRANT OPTION`? |

## 6. Tanda setiap putaran selesai

- [ ] **Putaran 1:** `payroll` ≥ 1 juta baris dengan 0 baris yatim. Akun contoh untuk 3 role ada. NIK/no HP terisi dan terenkripsi. `/api/health` menjawab dari MySQL memakai akun `app_backend`. Tampilan baru sudah dipakai di semua halaman. Ketiga laptop bisa menjalankannya.
- [ ] **Putaran 2:** semua halaman membaca dan menulis ke MySQL, tidak ada lagi data contoh. Setiap role hanya melihat menunya, dan API menolak role yang salah. `middleware/auth.js` bukan versi sementara lagi.
- [ ] **Putaran 3:** semua bukti Tahap 4, 5, dan 6 tersimpan di `docs/screenshots/`.
- [ ] **Putaran 4:** laporan, video ≤10 menit, slide, dan setiap anggota lulus latihan tanya jawab.

Setiap bukti diberi nama `tahap<nomor>-<urutan>-<isi>.png`, misalnya `tahap2-01-jumlah-baris.png`.
