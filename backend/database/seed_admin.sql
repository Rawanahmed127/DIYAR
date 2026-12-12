-- حساب الأدمن بس (من غير بيانات تجريبية). شغّليه في MySQL Workbench بعد schema.sql.
-- الباسورد الحالي: Diyar@12345 — غيّريه بعد أول دخول من صفحة الحساب > الأمان.
-- (الأفضل تستخدمي  npm run seed  عشان تحدّدي الإيميل والباسورد من .env)
USE diyar;

INSERT INTO users (first_name, last_name, email, password_hash, role, status, email_verified) VALUES
  ('روان', 'أحمد', 'admin@diyar.com', '$2a$10$g5zNnr6XSJ/0oodwzjenNORTCsG1Jw5ewc6OceHD/hPgobgCFn8Ua', 'admin', 'active', 1)
ON DUPLICATE KEY UPDATE
  password_hash = VALUES(password_hash), role = 'admin', status = 'active', email_verified = 1;

SELECT id, email, role, status FROM users;
