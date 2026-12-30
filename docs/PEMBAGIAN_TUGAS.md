# Pembagian Tugas JINKYU 人給

Repo: https://github.com/DewehGemink/tubes-sebede

Aturan dasarnya: **setiap orang memegang satu jalur dari database sampai tampilan**, bukan satu orang database, satu orang backend, satu orang frontend. Nilai individu diambil dari tanya jawab, jadi semua harus pernah menulis SQL, API, dan menyambungkan halaman web.

Dokumen ini menggantikan bagian "Pembagian tugas" di `docs/PRD.md`. Langkah per orang ada di `docs/panduan/`.

## 1. Siapa mengerjakan apa

| | Diksatya | Ilman | Razan |
| --- | --- | --- | --- |
| **Jalur** | Penggajian | Keamanan | Kepegawaian |
| **Penanggung jawab tahap** | Tahap 1, 2, dan 5 (Backup & Recovery) | Tahap 6 (Keamanan) | Tahap 4 (JMeter) |
| **Putaran 1: fondasi** | Generator `payroll` ±1,4 juta baris | Akun MySQL `app_backend`, isi `app_users`, isi NIK/no HP terenkripsi | Kerangka backend, sambungan web ke API |
| **Putaran 2: fitur** | Cari slip gaji, promosi (transaksi), integritas data | Login dan role, akun pengguna, audit log, demo SQL Injection | CRUD pegawai, CRUD departemen, laporan dan beranda |
| **Putaran 3: pengujian** | Rencana backup, simulasi bencana, PITR, backup terjadwal | ≥10 hak akses diuji dua arah, REVOKE, view, analisis CIA | 4 skenario JMeter, load test, stress test, analisis |
| **Putaran 4** | Laporan, video, slide, latihan tanya jawab (bertiga) | sama | sama |

Tahap 3 (aplikasi) dikerjakan bertiga lewat putaran 1 dan 2. Setiap orang menulis bagian laporan untuk tahap dan fiturnya sendiri.

**Putaran berikutnya baru dimulai setelah putaran sebelumnya selesai digabung ke `main`.** Di dalam satu putaran, ketiganya bisa bekerja bersamaan.

## 2. File milik siapa

Konflik Git terjadi kalau dua orang mengubah file yang sama. Jadi setiap orang hanya mengubah file miliknya.

| Folder | Diksatya | Ilman | Razan |
| --- | --- | --- | --- |
| `database/` | `generator/payroll.py` | `security.sql`, `triggers.sql`, `generator/isi_akun_dan_nik.py` | `views.sql` (view laporan) |
| `backend/src/routes/` | `payroll.js`, `promotions.js`, `integrity.js` | `auth.js`, `accounts.js`, `audit.js`, `demo-sql.js` | `employees.js`, `departments.js`, `reports.js`, `dashboard.js` |
| `backend/src/` lainnya | | `middleware/auth.js`, `crypto.js`, `.env.example` | `server.js`, `db.js`, `errors.js` |
| `frontend/src/app/` | `Payroll.tsx`, `Promotion.tsx`, `Integrity.tsx` | `Shell.tsx` (ada Login), `Audit.tsx`, `Accounts.tsx`, `SqlDemo.tsx` | `Employees.tsx`, `Reports.tsx`, `Home.tsx`, `api.ts` |
| Folder khusus | `backup/` | | `jmeter/` |

**File bersama.** Kabari grup dulu sebelum mengubah: `schema.sql`, `store.tsx`, `ui.tsx`, `routes.ts`, `package.json`, `README.md`, `docs/PRD.md`.

Dua hal yang disiapkan Razan di putaran 1 supaya putaran 2 tidak bentrok:

1. Memecah `Admin.tsx`, karena sekarang berisi 4 halaman milik 2 orang, menjadi `Audit.tsx`, `Accounts.tsx`, `SqlDemo.tsx`, dan `Integrity.tsx`.
2. Membuat semua file di `backend/src/routes/` dalam keadaan kosong dan sudah terdaftar di `server.js`. Setelah itu tidak ada yang perlu mengubah `server.js` lagi.

## 3. Kesepakatan teknis

**Alamat API**

| Pemilik | Alamat |
| --- | --- |
| Diksatya | `/api/payroll`, `/api/promotions`, `/api/integrity` |
| Ilman | `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/accounts`, `/api/audit-logs`, `/api/demo-sql/rentan`, `/api/demo-sql/aman` |
| Razan | `/api/health`, `/api/employees`, `/api/departments`, `/api/reports`, `/api/dashboard` |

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
| Diksatya | Ilman | Razan | Ilman |
| Ilman | Razan | Diksatya | Razan |
| Razan | Diksatya | Ilman | Diksatya |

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

- [ ] **Putaran 1:** `payroll` ≥ 1 juta baris dengan 0 baris yatim. Akun contoh untuk 3 role ada. NIK/no HP terisi dan terenkripsi. `/api/health` menjawab dari MySQL memakai akun `app_backend`. Ketiga laptop bisa menjalankannya.
- [ ] **Putaran 2:** semua halaman membaca dan menulis ke MySQL, tidak ada lagi data contoh. Setiap role hanya melihat menunya.
- [ ] **Putaran 3:** semua bukti Tahap 4, 5, dan 6 tersimpan di `docs/screenshots/`.
- [ ] **Putaran 4:** laporan, video ≤10 menit, slide, dan setiap anggota lulus latihan tanya jawab.

Setiap bukti diberi nama `tahap<nomor>-<urutan>-<isi>.png`, misalnya `tahap2-01-jumlah-baris.png`.
