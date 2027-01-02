-- JINKYU 人給 - security.sql
-- Jalankan sebagai root. Password TIDAK ditulis di sini karena file ini masuk Git.

-- Akun khusus aplikasi. Password acak ini langsung diganti setelahnya.
CREATE USER IF NOT EXISTS 'app_backend'@'localhost' IDENTIFIED BY RANDOM PASSWORD;

-- Least privilege: hanya tabel dan operasi yang dipakai fitur aplikasi.
GRANT SELECT, INSERT, UPDATE, DELETE ON employees.employees   TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON employees.departments TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.dept_emp  TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.titles    TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.salaries  TO 'app_backend'@'localhost';
GRANT SELECT, INSERT, UPDATE ON employees.app_users TO 'app_backend'@'localhost';
GRANT SELECT ON employees.dept_manager TO 'app_backend'@'localhost';
GRANT SELECT ON employees.payroll      TO 'app_backend'@'localhost';
-- Audit log hanya bisa ditambah dan dibaca, tidak bisa diubah atau dihapus.
GRANT SELECT, INSERT ON employees.audit_log TO 'app_backend'@'localhost';