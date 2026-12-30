"""Generator slip gaji JINKYU: mengisi tabel payroll (>= 1 juta baris)."""
import argparse
import random
import time
from datetime import date

import pymysql
from pymysql.cursors import SSCursor

BULAN = [date(2002, m, 1) for m in range(3, 9)]  # Maret s.d. Agustus 2002
BATCH = 5000

# Persentase tunjangan dari gaji pokok, menurut jabatan
TUNJANGAN = {
    "Manager": 0.25, "Technique Leader": 0.18, "Senior Engineer": 0.15,
    "Senior Staff": 0.12, "Engineer": 0.10, "Assistant Engineer": 0.07, "Staff": 0.06,
}
# Peluang pegawai lembur, menurut departemen
LEMBUR = {
    "d004": 0.55, "d005": 0.45, "d009": 0.40, "d006": 0.35, "d007": 0.30,
    "d008": 0.20, "d001": 0.20, "d002": 0.15, "d003": 0.10,
}

# Pegawai yang gaji, departemen, dan jabatannya berlaku pada bulan itu
SQL_PEGAWAI = """
SELECT s.emp_no, d.dept_no, t.title, s.salary
FROM salaries s
JOIN dept_emp d ON d.emp_no = s.emp_no AND d.from_date <= %s AND d.to_date > %s
JOIN titles   t ON t.emp_no = s.emp_no AND t.from_date <= %s AND t.to_date > %s
WHERE s.from_date <= %s AND s.to_date > %s
ORDER BY s.emp_no
"""

SQL_SLIP = """
INSERT INTO payroll
  (emp_no, dept_no, period, base_salary, allowance, overtime_pay, deduction, status, paid_at)
VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
"""


def buat_slip(emp_no, dept_no, jabatan, gaji_setahun, bulan):
    pokok = round(gaji_setahun / 12, 2)

    # Tunjangan: persentase jabatan, digeser sedikit supaya tidak seragam
    tunjangan = round(pokok * TUNJANGAN[jabatan] * random.uniform(0.85, 1.15), 2)

    # Lembur: hanya sebagian pegawai, kebanyakan sedikit jam, sedikit yang banyak
    lembur = 0
    if random.random() < LEMBUR[dept_no]:
        jam = min(random.lognormvariate(2.2, 0.6), 60)
        lembur = round(jam * pokok / 173 * 1.5, 2)

    # Potongan: pajak bertingkat, ditambah potongan absen untuk 8% pegawai
    pajak = 0.05 if pokok < 4000 else 0.10 if pokok < 7000 else 0.15
    potongan = pokok * pajak
    if random.random() < 0.08:
        potongan += pokok / 22 * random.randint(1, 3)
    potongan = round(potongan, 2)

    # Status: bulan terakhir masih ada yang menunggu, bulan lama hampir semua lunas
    acak = random.random()
    if acak < 0.005:
        status = "cancelled"
    elif bulan == BULAN[-1] and acak < 0.15:
        status = "pending"
    else:
        status = "paid"
    dibayar = bulan.replace(day=random.choice([25, 25, 25, 26, 27, 28])) if status == "paid" else None

    return (emp_no, dept_no, bulan, pokok, tunjangan, lembur, potongan, status, dibayar)


def main():
    ap = argparse.ArgumentParser(description="Isi tabel payroll")
    ap.add_argument("--db", default="employees")
    ap.add_argument("--user", default="root")
    ap.add_argument("--password", default="")
    ap.add_argument("--ulang", action="store_true", help="kosongkan payroll lalu isi dari awal")
    arg = ap.parse_args()

    random.seed(2002)  # angka acak selalu sama, jadi data di semua laptop identik
    akun = dict(host="127.0.0.1", user=arg.user, password=arg.password, database=arg.db, charset="utf8mb4")
    baca = pymysql.connect(**akun, cursorclass=SSCursor)  # membaca bertahap, hemat RAM
    tulis = pymysql.connect(**akun)
    cur = tulis.cursor()

    cur.execute("SELECT COUNT(*) FROM payroll")
    if cur.fetchone()[0] > 0 and not arg.ulang:
        raise SystemExit("payroll sudah berisi data. Tambahkan --ulang untuk mengisi dari awal.")
    cur.execute("TRUNCATE TABLE payroll")  # payroll_id kembali mulai dari 1

    mulai, total = time.perf_counter(), 0
    for bulan in BULAN:
        with baca.cursor() as sumber:
            sumber.execute(SQL_PEGAWAI, (bulan,) * 6)
            while pegawai := sumber.fetchmany(BATCH):
                cur.executemany(SQL_SLIP, [buat_slip(*p, bulan) for p in pegawai])
                tulis.commit()  # simpan per 5.000 baris
                total += len(pegawai)
        print(f"{bulan:%Y-%m}  total {total:>9,} baris  {time.perf_counter() - mulai:6.1f} detik", flush=True)

    detik = time.perf_counter() - mulai
    print(f"SELESAI: {total:,} baris dalam {detik:.1f} detik ({total / detik:,.0f} baris/detik)")
    baca.close()
    tulis.close()


if __name__ == "__main__":
    main()