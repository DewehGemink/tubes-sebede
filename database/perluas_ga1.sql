-- =====================================================================
-- JINKYU 人給 - perluas_ga1.sql
-- Memperluas database `employees` dari GA#1 tanpa mengubah isi data lama.
-- Dijalankan SEKALI. Backup dulu:
--
--   mysqldump -u root --single-transaction --routines --triggers employees --result-file=backup.sql
--   mysql -u root --default-character-set=utf8mb4 employees < perluas_ga1.sql
-- =====================================================================

-- ---------------------------------------------------------------------
-- A. Perluasan tabel lama: kolom terenkripsi, nomor otomatis, dan CHECK
-- ---------------------------------------------------------------------

-- AUTO_INCREMENT pada kolom yang dirujuk foreign key hanya bisa dipasang
-- saat pengecekan FK dimatikan. Tipe kolomnya tidak berubah, jadi FK tetap valid.
SET SESSION foreign_key_checks = 0;
ALTER TABLE employees
  MODIFY emp_no INT NOT NULL AUTO_INCREMENT,
  ADD COLUMN nik_enc   VARBINARY(64) NULL,
  ADD COLUMN phone_enc VARBINARY(64) NULL,
  ADD CONSTRAINT chk_employees_tanggal CHECK (hire_date > birth_date);
SET SESSION foreign_key_checks = 1;

ALTER TABLE dept_emp     ADD CONSTRAINT chk_dept_emp_periode     CHECK (from_date <= to_date);
ALTER TABLE dept_manager ADD CONSTRAINT chk_dept_manager_periode CHECK (from_date <= to_date);
ALTER TABLE titles       ADD CONSTRAINT chk_titles_periode       CHECK (from_date <= to_date);
ALTER TABLE salaries
  ADD CONSTRAINT chk_salaries_nilai   CHECK (salary > 0),
  ADD CONSTRAINT chk_salaries_periode CHECK (from_date <= to_date);

-- ---------------------------------------------------------------------
-- B. Tabel baru tugas besar (sama persis dengan schema.sql)
-- ---------------------------------------------------------------------

-- payroll: tabel transaksi besar (>= 1 juta baris), satu slip per pegawai per bulan.
-- net_pay dihitung MySQL sendiri, jadi tidak mungkin beda dengan rinciannya.
CREATE TABLE payroll (
  payroll_id   INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  emp_no       INT           NOT NULL,
  dept_no      CHAR(4)       NOT NULL,  -- departemen pada saat gaji dibayar
  period       DATE          NOT NULL,  -- selalu tanggal 1, mis. 2002-08-01
  base_salary  DECIMAL(10,2) NOT NULL,  -- gaji pokok per BULAN (USD)
  allowance    DECIMAL(10,2) NOT NULL DEFAULT 0,
  overtime_pay DECIMAL(10,2) NOT NULL DEFAULT 0,
  deduction    DECIMAL(10,2) NOT NULL DEFAULT 0,
  net_pay      DECIMAL(10,2) GENERATED ALWAYS AS (base_salary + allowance + overtime_pay - deduction) STORED NOT NULL,
  status       ENUM('paid','pending','cancelled') NOT NULL DEFAULT 'pending',
  paid_at      DATE          NULL,
  PRIMARY KEY (payroll_id),
  UNIQUE KEY uq_payroll_pegawai_periode (emp_no, period),
  KEY idx_payroll_dept_periode (dept_no, period, net_pay),
  KEY idx_payroll_periode_net (period, net_pay),
  CONSTRAINT fk_payroll_employees   FOREIGN KEY (emp_no)  REFERENCES employees (emp_no)    ON DELETE CASCADE,
  CONSTRAINT fk_payroll_departments FOREIGN KEY (dept_no) REFERENCES departments (dept_no) ON DELETE RESTRICT,
  CONSTRAINT chk_payroll_periode CHECK (DAYOFMONTH(period) = 1),
  CONSTRAINT chk_payroll_nilai   CHECK (base_salary > 0 AND allowance >= 0 AND overtime_pay >= 0 AND deduction >= 0 AND net_pay >= 0),
  CONSTRAINT chk_payroll_bayar   CHECK ((status = 'paid') = (paid_at IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- app_users: akun login aplikasi. password_hash = bcrypt (selalu 60 karakter).
CREATE TABLE app_users (
  user_id       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username      VARCHAR(30)  NOT NULL,
  full_name     VARCHAR(60)  NOT NULL,
  password_hash CHAR(60)     CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  role          ENUM('admin','hr_staff','manager') NOT NULL,
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  last_login_at DATETIME     NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_app_users_username (username),
  CONSTRAINT chk_app_users_hash CHECK (CHAR_LENGTH(password_hash) = 60)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- audit_log: siapa (user_id, db_user), kapan (changed_at), apa (sisanya).
-- user_id NULL berarti perubahan dilakukan langsung di MySQL, bukan lewat aplikasi.
CREATE TABLE audit_log (
  log_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  changed_at DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  user_id    INT UNSIGNED    NULL,
  db_user    VARCHAR(128)    NOT NULL,
  action     ENUM('INSERT','UPDATE','DELETE','VIEW_SENSITIVE') NOT NULL,
  table_name VARCHAR(64)     NOT NULL,
  record_id  VARCHAR(64)     NOT NULL,
  old_values JSON            NULL,
  new_values JSON            NULL,
  note       VARCHAR(200)    NULL,
  PRIMARY KEY (log_id),
  KEY idx_audit_waktu (changed_at),
  KEY idx_audit_data (table_name, record_id),
  CONSTRAINT fk_audit_app_users FOREIGN KEY (user_id) REFERENCES app_users (user_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
