/** Kesalahan yang pesannya boleh dibaca pengguna: throw new Gagal(404, "Pegawai tidak ditemukan") */
export class Gagal extends Error {
  constructor(status, pesan) {
    super(pesan);
    this.status = status;
  }
}