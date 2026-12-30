# PRD UX: Aplikasi Web JINKYU 人給 (Sistem Informasi Kepegawaian dan Penggajian)

## 0. Instruksi untuk alat desain

Buat **wireframe high-fidelity hitam-putih** untuk seluruh layar aplikasi web di dokumen ini. Fokusnya struktur, alur, dan isi layar (UX), bukan gaya visual. Tampilan akhir akan didesain ulang secara manual oleh tim.

Aturan wajib:

- **Hanya hitam, putih, dan abu-abu.** Tidak boleh ada warna lain sama sekali, termasuk untuk status, grafik, tombol, dan tautan. Bedakan status dengan teks, ikon, ketebalan garis, atau pola (garis putus-putus, arsiran), bukan warna.
- Platform **desktop web**, frame lebar **1440 px**. Aplikasi ini dipakai di laptop, tidak perlu versi mobile.
- Font sans-serif sederhana (misalnya Inter), dan font yang mendukung huruf Jepang (misalnya Noto Sans JP) khusus untuk kanji logo. Grid 8 px. Tanpa foto, ilustrasi, atau gradien. Ikon garis sederhana boleh.
- Semua teks antarmuka dalam **Bahasa Indonesia**. Pakai data contoh dari dokumen ini, bukan lorem ipsum.
- Buat setiap layar di bagian 6, termasuk state kosong, memuat, error, dan modal yang disebutkan.
- Logo cukup teks: kanji **人給** di dalam kotak hitam kecil (teks putih), diikuti tulisan **JINKYU**. Di bawah atau di samping logo boleh ada teks kecil "PT Hikari Karya".

## 1. Tentang aplikasi

**JINKYU (人給)** adalah aplikasi internal bagian SDM **PT Hikari Karya**, perusahaan fiktif dengan sekitar 300 ribu pegawai di 9 departemen.

- **Asal nama:** JINKYU gabungan dua kata Jepang, *jinji* (人事, kepegawaian) dan *kyūyo* (給与, gaji). Dua isi utama aplikasinya memang data pegawai dan penggajian.
- **Asal nama perusahaan:** *Hikari* (光) artinya cahaya.

JINKYU dipakai untuk mengelola data pegawai dan departemen, mencari slip gaji bulanan, memproses promosi dan kenaikan gaji, serta melihat laporan penggajian.

Ini proyek tugas besar mata kuliah Sistem Basis Data. Basis datanya besar (tabel slip gaji sekitar 1,4 juta baris), jadi UX harus selalu memakai pencarian, filter, dan paginasi. Aplikasi tidak pernah menampilkan semua data sekaligus.

Hal yang perlu diperhatikan desainer:

- **Periode data adalah Maret sampai Agustus 2002.** Periode terbaru di aplikasi adalah Agustus 2002, jadi tanggal di data contoh berada di sekitar tahun 1985 sampai 2002.
- Nama pegawai berasal dari data contoh internasional (misalnya Georgi Facello), bukan nama Indonesia. Pakai nama seperti itu di desain.
- Gaji ditampilkan sebagai angka dengan pemisah ribuan format Indonesia dan satuan **USD** (contoh: `USD 5.010`). Gaji pokok tahunan di data asli berkisar 40.000 sampai 150.000.
- Aplikasi ini juga dipakai untuk **demo keamanan basis data** (hak akses per role, data terenkripsi, audit log, dan demo SQL Injection). Fitur-fitur itu harus terlihat jelas di layar.

## 2. Pengguna dan role

Ada tiga role. Menu dan tombol yang tidak boleh dipakai suatu role **disembunyikan**, bukan hanya dinonaktifkan.

| Role | Label di UI | Siapa | Tugas utama |
| --- | --- | --- | --- |
| `admin` | Admin | Admin sistem / IT | Semua fitur, kelola akun aplikasi, audit log, demo keamanan |
| `hr_staff` | Staf HR | Operator SDM | Kelola pegawai dan departemen, cari slip gaji, proses promosi |
| `manager` | Manajer | Manajer departemen | Hanya melihat beranda ringkas dan laporan, tanpa data pribadi |

### Matriks akses

| Fitur / layar | Admin | Staf HR | Manajer |
| --- | --- | --- | --- |
| Login, logout | ✓ | ✓ | ✓ |
| Beranda | ✓ (lengkap) | ✓ (lengkap) | ✓ (ringkas) |
| Pegawai: lihat, cari, detail | ✓ | ✓ | – |
| Pegawai: tambah, ubah | ✓ | ✓ | – |
| Pegawai: hapus | ✓ | – | – |
| Lihat NIK / no HP lengkap (dekripsi) | ✓ | ✓ | – |
| Departemen: lihat | ✓ | ✓ | – |
| Departemen: tambah, ubah, hapus | ✓ | ✓ (tanpa hapus) | – |
| Cari slip gaji | ✓ | ✓ | – |
| Promosi / kenaikan gaji | ✓ | ✓ | – |
| Laporan | ✓ | ✓ | ✓ |
| Audit log | ✓ | – | – |
| Kelola akun aplikasi | ✓ | – | – |
| Demo SQL Injection | ✓ | – | – |
| Integritas data | ✓ | – | – |

## 3. Peta navigasi

```text
Login
└── App shell (sidebar + topbar)
    ├── Beranda
    ├── Pegawai
    │   ├── Daftar pegawai
    │   ├── Detail pegawai (tab: Profil · Riwayat jabatan · Riwayat gaji · Riwayat departemen · Slip gaji)
    │   └── Form tambah / ubah pegawai
    ├── Departemen
    ├── Slip Gaji (pencarian)
    │   └── Panel detail slip
    ├── Promosi & Kenaikan Gaji (wizard 3 langkah)
    ├── Laporan (tab: Total gaji per bulan · Top 10 gaji · Pegawai per departemen)
    └── Administrasi (khusus Admin)
        ├── Audit Log
        ├── Akun Pengguna
        ├── Demo SQL Injection
        └── Integritas Data
Halaman sistem: 403 Akses ditolak · 404 Tidak ditemukan · Modal sesi berakhir
```

Urutan menu sidebar per role:

- **Admin:** Beranda, Pegawai, Departemen, Slip Gaji, Promosi & Kenaikan Gaji, Laporan, lalu grup "Administrasi": Audit Log, Akun Pengguna, Demo SQL Injection, Integritas Data.
- **Staf HR:** Beranda, Pegawai, Departemen, Slip Gaji, Promosi & Kenaikan Gaji, Laporan.
- **Manajer:** Beranda, Laporan.

## 4. Kerangka layar (app shell)

- **Sidebar kiri** (lebar 240 px, bisa diciutkan jadi ikon saja): logo 人給 JINKYU di atas (saat sidebar diciutkan, hanya kotak kanji 人給), daftar menu sesuai role, menu aktif ditandai blok hitam dengan teks putih.
- **Topbar** (tinggi 64 px): judul halaman dan breadcrumb di kiri. Di kanan: label periode aktif "Periode: Agustus 2002", lalu nama pengguna dengan badge role (contoh: `Rina Putri · Staf HR`), lalu menu dropdown berisi "Keluar".
- **Area konten:** padding 32 px. Setiap halaman diawali judul (H1), satu kalimat penjelasan singkat, lalu tombol aksi utama di kanan atas bila ada.
- **Toast notifikasi** di kanan atas, hilang otomatis setelah 5 detik. Toast sukses ditandai ikon centang, toast gagal ditandai ikon silang dan garis tepi tebal.

## 5. Komponen dan pola umum

**Tabel data**

- Header tetap (sticky), kolom angka rata kanan, baris belang abu-abu muda.
- Kolom bisa diurutkan dengan klik header (ikon panah naik/turun).
- Aksi baris di kolom paling kanan: ikon lihat, ubah, hapus sesuai hak akses.
- Klik baris membuka detail.

**Bar filter** di atas tabel

- Kotak cari, dropdown filter, tombol "Terapkan" dan "Reset".
- Filter yang aktif tampil sebagai chip yang bisa dihapus satu per satu.

**Paginasi**

- Pola: `Menampilkan 41–60` · tombol `‹ Sebelumnya` · `Halaman 3` · `Berikutnya ›` · pilihan jumlah baris `20 / 50 / 100`.
- Untuk tabel besar (pegawai dan slip gaji) **tidak ada lompatan ke halaman terakhir dan tidak ada total halaman pasti.** Ini disengaja demi performa basis data.

**Info waktu query**

- Teks kecil abu-abu di bawah tabel besar, contoh: `Waktu query: 14 ms · memakai index`.
- Dipakai untuk demo performa index. Tampilkan di Daftar Pegawai, Slip Gaji, dan Laporan.

**Data sensitif (NIK, no HP)**

- Selalu tampil tersamar dulu, contoh: `3578 •••• •••• 0012`.
- Ada tombol kecil "Tampilkan" (ikon mata) untuk Admin/Staf HR. Di sebelahnya ada keterangan kecil: "Terenkripsi AES di basis data. Membuka data ini dicatat di audit log."

**Modal konfirmasi**

- Modal untuk aksi yang mengubah data penting berisi judul, penjelasan dampak, tombol sekunder "Batal", dan tombol utama.
- Tombol utama memakai kata kerja spesifik, misalnya "Hapus pegawai", bukan "OK".

**Form**

- Label di atas field, tanda `*` untuk field wajib.
- Pesan error di bawah field (ikon peringatan dan teks tebal) muncul saat field ditinggalkan dan saat submit.
- Tombol simpan menampilkan spinner dan teks "Menyimpan…" selama proses.

**State yang harus ada di setiap daftar**

- Memuat: skeleton baris abu-abu.
- Kosong karena filter: "Tidak ada hasil untuk filter ini." dengan tombol "Reset filter".
- Kosong karena belum ada data: pesan dan tombol tambah.
- Error: "Gagal memuat data. Periksa koneksi ke server." dengan tombol "Coba lagi".

**Format**

- Tanggal: `26 Jun 1986`.
- Periode: `Agustus 2002`.
- Uang: `USD 5.010`.
- Nomor pegawai: angka polos, contoh `10001`.

## 6. Spesifikasi layar

### L01. Login

- Kartu di tengah layar berisi logo 人給 JINKYU, subjudul "Sistem Informasi Kepegawaian dan Penggajian · PT Hikari Karya", field "Nama pengguna", field "Kata sandi" (dengan tombol tampilkan/sembunyikan), dan tombol "Masuk".
- Error kredensial ditampilkan di atas form: "Nama pengguna atau kata sandi salah." Pesannya sama untuk dua kasus agar tidak membocorkan mana yang salah.
- Setelah 5 kali gagal: "Terlalu banyak percobaan. Coba lagi dalam 1 menit." dan tombol Masuk nonaktif dengan hitung mundur.
- Catatan kecil di bawah kartu: "Hanya untuk pengguna internal. Aktivitas dicatat."
- Setelah berhasil, pengguna diarahkan ke Beranda.

### L02. Beranda

**Admin dan Staf HR**

- Empat kartu angka:
  - Pegawai aktif: `240.124`
  - Departemen: `9`
  - Total gaji bersih Agustus 2002: `USD 1.203.450.000`
  - Slip gaji Agustus 2002: `240.124`
- Grafik garis kecil: total gaji bersih Maret sampai Agustus 2002.
- Panel "Aksi cepat" berisi tombol Tambah pegawai, Cari slip gaji, dan Proses promosi.
- Khusus Admin: panel "Aktivitas terbaru" berisi 5 baris audit log terakhir (waktu, pengguna, aksi, tabel) dan tautan "Lihat semua".

**Manajer**

- Tiga kartu angka: pegawai aktif, total gaji bersih periode terakhir, rata-rata gaji bersih.
- Grafik batang total gaji per departemen untuk periode terakhir.
- Tautan "Buka laporan lengkap".
- Tidak ada data per orang.

### L03. Daftar Pegawai

**Header halaman**

- Judul "Pegawai" dengan keterangan "Data pegawai perusahaan. Cari berdasarkan nomor atau nama."
- Tombol utama "+ Tambah pegawai".

**Filter**

- Kotak cari: "Cari nomor pegawai atau nama…"
- Dropdown Departemen (Semua, plus 9 departemen).
- Dropdown Jabatan (Semua, Staff, Senior Staff, Engineer, Senior Engineer, Assistant Engineer, Technique Leader, Manager).
- Dropdown Status (Aktif / Tidak aktif / Semua; bawaan Aktif).
- Dropdown Jenis kelamin.

**Tabel**

| Kolom | Isi |
| --- | --- |
| No. pegawai | angka |
| Nama lengkap | nama depan dan belakang |
| Jenis kelamin | L / P |
| Departemen | departemen saat ini |
| Jabatan | jabatan saat ini |
| Tanggal masuk | tanggal |
| Gaji pokok | gaji aktif |
| Status | badge Aktif / Tidak aktif |
| Aksi | lihat · ubah · hapus |

Badge status: Aktif = kotak hitam teks putih, Tidak aktif = kotak garis putus-putus.

**Data contoh**

| No. | Nama | JK | Departemen | Jabatan | Masuk | Gaji pokok | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 10001 | Georgi Facello | L | Development | Senior Engineer | 26 Jun 1986 | USD 88.958 | Aktif |
| 10002 | Bezalel Simmel | P | Sales | Staff | 21 Nov 1985 | USD 72.527 | Aktif |
| 10003 | Parto Bamford | L | Production | Senior Engineer | 28 Agu 1986 | USD 43.311 | Aktif |
| 10004 | Chirstian Koblick | L | Production | Senior Engineer | 1 Des 1986 | USD 74.057 | Aktif |
| 10008 | Saniya Kalloufi | L | Development | Assistant Engineer | 15 Sep 1994 | USD 52.668 | Tidak aktif |

**Catatan**

- Paginasi tabel besar dan info waktu query.
- Pencarian dijalankan saat menekan Enter atau tombol "Terapkan", bukan setiap ketikan.

### L04. Detail Pegawai

**Header**

- Nama besar, nomor pegawai, badge status.
- Baris info: departemen saat ini, jabatan saat ini, gaji pokok aktif.
- Tombol "Ubah data".
- Tombol "Proses promosi", yang membuka L10 dengan pegawai ini sudah terpilih.
- Khusus Admin: tombol sekunder "Hapus".

**Tab**

1. **Profil**
   - Nomor pegawai, nama depan, nama belakang, jenis kelamin, tanggal lahir, tanggal masuk.
   - NIK dan No. HP memakai pola data sensitif (tersamar, tombol Tampilkan).
2. **Riwayat jabatan**
   - Timeline vertikal dari terbaru: jabatan, tanggal mulai, tanggal selesai.
   - Baris aktif ditandai "Saat ini" dengan garis tebal.
3. **Riwayat gaji**
   - Tabel: gaji pokok, dari, sampai, perubahan (+/− dan persen).
   - Di atasnya ada grafik garis kenaikan gaji.
4. **Riwayat departemen**
   - Tabel penempatan: departemen, dari, sampai.
5. **Slip gaji**
   - Daftar slip gaji pegawai ini (Maret sampai Agustus 2002).
   - Klik membuka panel detail slip (L09).

### L05. Form Tambah / Ubah Pegawai

Halaman penuh dengan dua kolom bagian.

**Field "Data pribadi"**

- Nama depan* (maks. 14 karakter)
- Nama belakang* (maks. 16 karakter)
- Jenis kelamin* (radio L/P)
- Tanggal lahir* (usia minimal 17 tahun saat tanggal masuk)
- NIK* (16 digit angka)
- No. HP (format 08xx, 10 sampai 13 digit)

**Field "Penempatan awal"** (hanya saat tambah)

- Tanggal masuk*
- Departemen*
- Jabatan*
- Gaji pokok tahunan* (angka, minimal 38.000)

**Perilaku**

- Kotak info di atas field NIK/No. HP: "NIK dan No. HP disimpan terenkripsi."
- Mode ubah:
  - Bagian penempatan awal tidak muncul. Penempatan diubah lewat promosi.
  - Nomor pegawai tampil read-only.
- Footer form tetap (sticky) dengan tombol "Batal" dan "Simpan pegawai".
- Jika pengguna meninggalkan form yang sudah diubah, muncul modal "Buang perubahan?".
- Setelah sukses: toast "Pegawai 500025 berhasil disimpan", lalu pindah ke Detail Pegawai.

### L06. Modal Hapus Pegawai (khusus Admin)

- Judul: "Hapus pegawai Georgi Facello (10001)?"
- Penjelasan: "Semua riwayat jabatan, gaji, departemen, dan slip gaji pegawai ini ikut terhapus. Tindakan ini tidak bisa dibatalkan."
- Field konfirmasi: "Ketik 10001 untuk melanjutkan". Tombol "Hapus pegawai" baru aktif bila isian cocok.

### L07. Departemen

Daftarnya hanya 9 baris, jadi tidak perlu paginasi.

**Tabel**

| Kolom | Isi |
| --- | --- |
| Kode | contoh `d005` |
| Nama departemen | nama |
| Manajer saat ini | nama manajer |
| Jumlah pegawai aktif | angka |
| Aksi | ubah · hapus (hapus khusus Admin) |

**Data contoh**

| Kode | Nama | Manajer | Pegawai aktif |
| --- | --- | --- | --- |
| d001 | Marketing | Vishwani Minakawa | 14.842 |
| d002 | Finance | Isamu Legleitner | 12.437 |
| d003 | Human Resources | Karsten Sigstam | 12.898 |
| d004 | Production | Oscar Ghazalie | 53.304 |
| d005 | Development | Leon DasSarma | 61.386 |
| d006 | Quality Management | Dung Pesch | 14.546 |
| d007 | Sales | Hauke Zhang | 37.701 |
| d008 | Research | Hilary Kambil | 15.441 |
| d009 | Customer Service | Yuchang Weedman | 17.569 |

**Perilaku**

- Tombol "+ Tambah departemen" membuka modal dengan field Kode* (format `d` + 3 angka, unik) dan Nama departemen* (unik, maks. 40 karakter).
- Ubah memakai modal yang sama. Kode tidak bisa diubah.
- Hapus departemen yang masih punya pegawai **ditolak**. Modal menjelaskan: "Departemen ini masih punya 61.386 pegawai aktif. Pindahkan pegawai terlebih dahulu." dan hanya ada tombol "Mengerti".

### L08. Cari Slip Gaji

Halaman paling penting untuk demo performa. Tabel di belakangnya berisi sekitar 1,4 juta baris.

**Header halaman**

- Judul "Slip Gaji" dengan keterangan "Cari slip gaji bulanan pegawai."

**Panel filter**

- Nama atau nomor pegawai.
- Departemen.
- Periode (pilih bulan, Maret sampai Agustus 2002, bisa lebih dari satu).
- Rentang gaji bersih (min sampai maks).
- Status (Semua / Dibayar / Menunggu / Dibatalkan).
- Tombol "Cari" dan "Reset".

**Perilaku awal**

- Sebelum ada pencarian tampil state awal: "Pilih minimal satu filter lalu tekan Cari."
- Halaman tidak memuat apa pun otomatis.

**Tabel hasil**

| Kolom | Isi |
| --- | --- |
| ID slip | angka |
| Periode | bulan tahun |
| No. pegawai | angka |
| Nama | nama |
| Departemen | nama |
| Gaji pokok | uang |
| Tunjangan | uang |
| Lembur | uang |
| Potongan | uang |
| Gaji bersih | uang, tebal |
| Status | badge |

**Data contoh**

| ID | Periode | No. | Nama | Departemen | Pokok | Tunjangan | Lembur | Potongan | Bersih | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1185402 | Agustus 2002 | 10001 | Georgi Facello | Development | 7.413 | 890 | 312 | 741 | **7.874** | Dibayar |
| 1185403 | Agustus 2002 | 10002 | Bezalel Simmel | Sales | 6.044 | 725 | 0 | 604 | **6.165** | Dibayar |
| 1185404 | Agustus 2002 | 10003 | Parto Bamford | Production | 3.609 | 433 | 180 | 361 | **3.861** | Menunggu |

**Catatan**

- Badge status tanpa warna: Dibayar = kotak hitam, Menunggu = kotak garis tebal, Dibatalkan = teks dicoret.
- Paginasi tabel besar dan info waktu query.
- Baris ringkasan di atas tabel: "Hasil untuk: Development · Agustus 2002".

### L09. Panel Detail Slip Gaji

- Drawer dari kanan (lebar 480 px) berbentuk slip.
- **Kepala slip:** logo 人給 JINKYU, nama perusahaan "PT Hikari Karya", periode, ID slip, tanggal bayar.
- **Identitas:** nomor dan nama pegawai, departemen, jabatan.
- **Rincian:** gaji pokok, tunjangan, lembur, potongan, lalu garis tebal dan **Gaji bersih**.
- **Status pembayaran.**
- Tombol "Cetak" (versi siap cetak hitam-putih) dan "Tutup".

### L10. Promosi & Kenaikan Gaji (wizard 3 langkah)

Fitur transaksi utama. Satu proses mengubah beberapa tabel sekaligus: gaji dan jabatan lama ditutup, gaji dan jabatan baru ditambahkan, dan perubahan dicatat di audit log. Jika ada langkah yang gagal, semua dibatalkan. UX harus menyampaikan sifat "semua atau tidak sama sekali" ini.

Indikator langkah di atas: `1 Pilih pegawai — 2 Isi perubahan — 3 Tinjau & proses`.

**Langkah 1: Pilih pegawai**

- Kotak cari nomor atau nama pegawai dengan hasil dropdown. Hanya pegawai aktif yang bisa dipilih.
- Setelah dipilih, tampil kartu ringkas: nama, nomor, departemen, jabatan saat ini, gaji pokok saat ini, dan sejak kapan.

**Langkah 2: Isi perubahan**

- Jenis perubahan* (radio): Promosi jabatan dan kenaikan gaji / Kenaikan gaji saja / Pindah jabatan saja.
- Jabatan baru (dropdown; wajib bila ada perubahan jabatan; tidak boleh sama dengan jabatan saat ini).
- Gaji pokok baru (wajib bila ada kenaikan gaji). Di bawahnya tampil otomatis "Naik USD 4.200 (+4,7%)".
- Tanggal efektif* (tidak boleh lebih awal dari tanggal mulai gaji/jabatan saat ini).
- Alasan / catatan (opsional, maks. 200 karakter).

**Langkah 3: Tinjau & proses**

- Tabel perbandingan dua kolom "Sebelum" dan "Sesudah" untuk jabatan dan gaji pokok.
- Teks yang menjelaskan apa yang akan terjadi:
  1. Gaji dan jabatan lama ditutup per 31 Agu 2002.
  2. Gaji dan jabatan baru berlaku mulai 1 Sep 2002.
  3. Perubahan dicatat di audit log.
- Kotak info: "Semua perubahan diproses dalam satu transaksi. Jika ada yang gagal, tidak ada data yang berubah."
- Tombol "Kembali" dan "Proses promosi".

**Hasil**

- **Sukses:** layar konfirmasi dengan ikon centang besar, "Promosi berhasil diproses", ringkasan perubahan, nomor transaksi/audit, dan tombol "Lihat detail pegawai" serta "Proses pegawai lain".
- **Gagal:** layar dengan ikon silang besar, "Promosi gagal. Tidak ada data yang berubah (transaksi dibatalkan)." Di bawahnya alasan singkat, misalnya "Data pegawai sedang diubah pengguna lain, coba lagi.", lalu tombol "Coba lagi" dan "Kembali ke langkah 2".

### L11. Laporan

- Judul "Laporan Penggajian".
- Filter periode (rentang bulan Maret sampai Agustus 2002) dan departemen (khusus Admin/Staf HR; Manajer melihat semua departemen dalam bentuk ringkasan).
- Tombol "Unduh CSV".
- Ada tiga tab.
- Semua grafik hitam-putih: batang hitam/abu-abu, pembeda seri memakai arsiran. Setiap grafik disertai tabel angka di bawahnya.

**Tab 1: Total gaji per bulan**

- Grafik batang bertumpuk: sumbu X periode, batang per departemen.
- Tabel pivot: baris departemen, kolom bulan, total di baris dan kolom terakhir.

**Tab 2: Top 10 gaji**

- Tabel peringkat 1 sampai 10: peringkat, nomor pegawai, nama, departemen, jabatan, gaji bersih.
- Untuk Manajer, kolom nama dan nomor pegawai disembunyikan dan tampil "Disembunyikan" (data pribadi tidak terlihat oleh Manajer).

**Tab 3: Pegawai per departemen**

- Grafik batang horizontal jumlah pegawai aktif per departemen.
- Tabel: departemen, jumlah pegawai, rata-rata gaji pokok, gaji tertinggi, gaji terendah.

### L12. Audit Log (khusus Admin)

- Judul "Audit Log" dengan keterangan "Catatan otomatis setiap perubahan data penting."
- Filter: rentang waktu, pengguna, tabel (`employees`, `salaries`, `titles`, `departments`, `app_users`), aksi (INSERT / UPDATE / DELETE / LIHAT DATA SENSITIF).
- Tabel: waktu, pengguna, role, aksi, tabel, ID data, ringkasan.

**Data contoh**

| Waktu | Pengguna | Aksi | Tabel | ID data | Ringkasan |
| --- | --- | --- | --- | --- | --- |
| 16 Des 2026 10:42:11 | rina.hr | UPDATE | salaries | 10001 | Gaji 88.958 → 93.158 |
| 16 Des 2026 10:42:11 | rina.hr | INSERT | titles | 10001 | Jabatan baru: Technique Leader |
| 16 Des 2026 10:15:03 | admin | LIHAT DATA SENSITIF | employees | 10002 | Membuka NIK |
| 16 Des 2026 09:58:47 | rina.hr | INSERT | employees | 500025 | Pegawai baru: Ayu Lestari |

**Perilaku**

- Klik baris membuka detail berupa dua kolom "Nilai lama" dan "Nilai baru". Field yang berubah ditandai garis tebal di kiri.
- Audit log hanya bisa dibaca. Tidak ada tombol ubah atau hapus.

### L13. Akun Pengguna (khusus Admin)

- Tabel: nama pengguna, nama lengkap, role, status (Aktif / Nonaktif), login terakhir, aksi.
- Tombol "+ Tambah akun" membuka modal: nama pengguna*, nama lengkap*, role* (Admin / Staf HR / Manajer), kata sandi sementara*. Di bawah field kata sandi ada indikator kekuatan berbentuk teks: Lemah / Sedang / Kuat.
- Aksi per baris: ubah role, nonaktifkan/aktifkan, reset kata sandi. Reset kata sandi memakai modal konfirmasi dan menampilkan kata sandi sementara satu kali.
- Admin tidak bisa menonaktifkan akunnya sendiri. Tombolnya disembunyikan dan diberi keterangan.
- Catatan kecil: "Kata sandi disimpan sebagai hash bcrypt dan tidak bisa dilihat."

### L14. Demo SQL Injection (khusus Admin)

Halaman edukasi untuk membuktikan perbedaan query rentan dan query aman. Beri banner peringatan di atas: "Halaman demo keamanan. Hanya aktif di lingkungan lokal."

Tata letak dua panel berdampingan dengan kotak input yang sama:

| Panel kiri: Versi rentan | Panel kanan: Versi aman |
| --- | --- |
| Label "Query digabung langsung dengan input (string concatenation)" | Label "Prepared statement (parameter terikat)" |
| Kotak cari nama pegawai + tombol "Jalankan" | Kotak cari nama pegawai + tombol "Jalankan" |
| Kotak kode monospace berisi query SQL yang benar-benar dikirim | Kotak kode monospace berisi query dengan `?` dan nilai parameter terpisah |
| Hasil: jumlah baris + tabel hasil | Hasil: jumlah baris + tabel hasil |

**Perilaku**

- Tombol bantu "Isi contoh serangan" mengisi kedua kotak dengan `' OR '1'='1`.
- Contoh hasil: panel kiri "300.024 baris bocor" dengan ikon peringatan; panel kanan "0 baris — input dibaca sebagai teks biasa" dengan ikon centang.

### L15. Integritas Data (khusus Admin)

Dipakai saat demo backup dan pemulihan untuk membandingkan isi basis data sebelum bencana dan sesudah pemulihan.

**Tabel per tabel basis data**

| Kolom | Isi |
| --- | --- |
| Nama tabel | nama |
| Jumlah baris | angka |
| Checksum | angka panjang, font monospace |
| Waktu cek | tanggal dan jam |

**Perilaku**

- Tombol "Cek sekarang" (dengan state memuat, karena bisa beberapa detik).
- Tombol "Simpan sebagai titik acuan".
- Bila sudah ada titik acuan, muncul kolom tambahan "Acuan" dan "Cocok?" (✓ / ✗).
- Ringkasan di atas: "9 dari 9 tabel cocok dengan titik acuan 16 Des 2026 09:00" atau "2 tabel berbeda".

### L16. Halaman sistem

- **403 Akses ditolak:** "Anda tidak punya akses ke halaman ini." dan tombol "Kembali ke Beranda".
- **404:** "Halaman tidak ditemukan." dan tombol "Kembali ke Beranda".
- **Modal sesi berakhir:** "Sesi Anda berakhir. Silakan masuk kembali." dan tombol "Masuk". Muncul di atas halaman yang sedang dibuka.
- **Error server umum:** banner di atas konten: "Terjadi gangguan pada server. Coba lagi beberapa saat." dan tombol "Muat ulang".

## 7. Alur utama (user flow)

1. **Staf HR mencari slip gaji:** Login → Beranda → Slip Gaji → isi filter Departemen "Development" dan Periode "Agustus 2002" → Cari → pindah ke halaman 2 → klik baris → panel detail slip → Cetak.
2. **Staf HR memproses promosi:** Pegawai → cari "10001" → Detail Pegawai → "Proses promosi" → wizard langkah 2 (jabatan dan gaji baru) → langkah 3 tinjau → Proses → layar sukses → Lihat detail pegawai (riwayat jabatan dan gaji sudah bertambah).
3. **Staf HR menambah pegawai:** Pegawai → Tambah pegawai → isi form → error validasi NIK kurang dari 16 digit → perbaiki → Simpan → Detail Pegawai baru.
4. **Manajer melihat laporan:** Login → Beranda ringkas → Laporan → tab Total gaji per bulan → ganti rentang periode → Unduh CSV. Manajer yang mencoba membuka `/pegawai` lewat URL melihat halaman 403.
5. **Admin memeriksa keamanan:** Audit Log → filter aksi "UPDATE" → buka detail nilai lama dan baru → Demo SQL Injection → isi contoh serangan → bandingkan dua panel.
6. **Admin saat demo pemulihan:** Integritas Data → Cek sekarang → Simpan sebagai titik acuan → (bencana dan pemulihan dilakukan di luar aplikasi) → Cek sekarang lagi → semua tabel "Cocok ✓".

## 8. Aturan UX umum

- Setiap aksi yang mengubah data memberi umpan balik: toast sukses, atau pesan error yang menjelaskan apa yang salah dan apa yang harus dilakukan.
- Tombol utama per layar hanya satu (isi hitam). Tombol sekunder memakai garis tepi. Aksi berbahaya memakai garis tepi tebal dengan ikon peringatan, bukan warna merah.
- Semua elemen interaktif bisa dipakai dengan keyboard dan punya fokus yang terlihat jelas (garis tepi tebal 2 px).
- Kontras teks minimal 4,5:1 (teks abu-abu tidak lebih terang dari #6B6B6B di atas putih).
- Teks tombol memakai kata kerja yang jelas: "Simpan pegawai", "Proses promosi", "Hapus departemen". Hindari "OK" atau "Submit".
- Angka uang dan jumlah baris selalu rata kanan dan memakai pemisah ribuan.
- Jangan ada fitur yang memuat seluruh isi tabel besar sekaligus (tidak ada tombol "Tampilkan semua" atau ekspor semua slip gaji).

## 9. Di luar cakupan

- Versi mobile dan tablet
- Mode gelap dan tema warna
- Fitur SDM lain: cuti, absensi, rekrutmen, penilaian kinerja
- Login dengan Google/SSO dan lupa kata sandi lewat email (reset dilakukan Admin)
- Notifikasi email
- Pengaturan backup dari dalam aplikasi (backup dijalankan lewat skrip terpisah)

## 10. Daftar layar yang harus dihasilkan

1. L01 Login (normal, error kredensial, terkunci sementara)
2. L02 Beranda: versi Admin, Staf HR, dan Manajer
3. L03 Daftar Pegawai (berisi data, memuat, kosong karena filter)
4. L04 Detail Pegawai: lima tab
5. L05 Form Tambah Pegawai (kosong dan dengan error validasi) dan Form Ubah Pegawai
6. L06 Modal Hapus Pegawai
7. L07 Departemen, modal tambah/ubah, modal tolak hapus
8. L08 Cari Slip Gaji (state awal, berisi hasil, tidak ada hasil)
9. L09 Panel Detail Slip Gaji
10. L10 Wizard Promosi: langkah 1, 2, 3, layar sukses, layar gagal
11. L11 Laporan: tiga tab, termasuk versi Manajer di tab Top 10
12. L12 Audit Log dan detail nilai lama/baru
13. L13 Akun Pengguna dan modal tambah akun
14. L14 Demo SQL Injection (sebelum dan sesudah dijalankan)
15. L15 Integritas Data (belum ada acuan, semua cocok, ada yang berbeda)
16. L16 Halaman 403, 404, modal sesi berakhir
