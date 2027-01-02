import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: Number(process.env.DB_POOL_SIZE ?? 10),
  charset: "utf8mb4",
  dateStrings: true, // tanggal tetap "2002-08-01", tidak bergeser karena zona waktu
  decimalNumbers: true, // DECIMAL dibaca sebagai angka, bukan teks
});

/** Query biasa. Selalu pakai tanda tanya: query("... WHERE emp_no = ?", [10001]) */
export async function query(sql, params = []) {
  const [hasil] = await pool.execute(sql, params);
  return hasil;
}

/**
 * Beberapa perubahan yang harus berhasil semua atau batal semua.
 * userId disimpan di @app_user_id supaya trigger audit tahu siapa pelakunya.
 */
export async function transaksi(userId, kerjakan) {
  const db = await pool.getConnection();
  try {
    await db.execute("SET @app_user_id = ?", [userId]);
    await db.beginTransaction();
    const hasil = await kerjakan(db);
    await db.commit();
    return hasil;
  } catch (err) {
    await db.rollback();
    throw err;
  } finally {
    // koneksi dipakai ulang orang lain, jadi identitasnya wajib dibersihkan
    await db.query("SET @app_user_id = NULL").catch(() => {});
    db.release();
  }
}