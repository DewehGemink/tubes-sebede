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