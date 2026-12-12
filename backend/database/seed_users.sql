-- حسابات تجريبية لكل دور (باسورد الكل: Diyar@12345)
-- شغّليه في MySQL Workbench بعد schema.sql. تقدري تشغّليه أكتر من مرة (بيرجّع الباسورد والحالة لأصلهم).
USE diyar;

INSERT INTO users (first_name, last_name, email, password_hash, role, status, email_verified) VALUES
  ('روان', 'أحمد',  'admin@diyar.com',  '$2a$10$g5zNnr6XSJ/0oodwzjenNORTCsG1Jw5ewc6OceHD/hPgobgCFn8Ua', 'admin', 'active',  1),
  ('عمر',  'حسن',   'owner@diyar.com',  '$2a$10$g5zNnr6XSJ/0oodwzjenNORTCsG1Jw5ewc6OceHD/hPgobgCFn8Ua', 'owner', 'active',  1),
  ('محمد', 'علي',   'buyer@diyar.com',  '$2a$10$g5zNnr6XSJ/0oodwzjenNORTCsG1Jw5ewc6OceHD/hPgobgCFn8Ua', 'buyer', 'active',  1),
  ('هند',  'سمير',  'pending-owner@diyar.com', '$2a$10$g5zNnr6XSJ/0oodwzjenNORTCsG1Jw5ewc6OceHD/hPgobgCFn8Ua', 'owner', 'pending', 1)
ON DUPLICATE KEY UPDATE
  password_hash = VALUES(password_hash), role = VALUES(role), status = VALUES(status), email_verified = 1;

SELECT id, email, role, status FROM users WHERE email IN ('admin@diyar.com','owner@diyar.com','buyer@diyar.com','pending-owner@diyar.com');
