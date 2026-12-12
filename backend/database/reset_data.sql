-- =====================================================================
--  مسح كل البيانات والإبقاء على حساب الأدمن بس   (شغّليه في MySQL Workbench)
--  بيحافظ على شكل الجداول، ويمسح الصفوف بس. بعده الموقع بيبقى فاضي تمامًا.
--  الأدمن: admin@diyar.com   الباسورد: Diyar@12345  (غيّريه بعد أول دخول)
-- =====================================================================
USE diyar;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE contact_messages;
TRUNCATE TABLE reports;
TRUNCATE TABLE saved_searches;
TRUNCATE TABLE notifications;
TRUNCATE TABLE inquiry_messages;
TRUNCATE TABLE inquiries;
TRUNCATE TABLE viewings;
TRUNCATE TABLE favorites;
TRUNCATE TABLE property_images;
TRUNCATE TABLE properties;
TRUNCATE TABLE sessions;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (first_name, last_name, email, password_hash, role, status, email_verified) VALUES
  ('روان', 'أحمد', 'admin@diyar.com', '$2a$10$g5zNnr6XSJ/0oodwzjenNORTCsG1Jw5ewc6OceHD/hPgobgCFn8Ua', 'admin', 'active', 1);

-- تأكيد: لازم الأرقام دي كلها 0 ما عدا users = 1
SELECT
  (SELECT COUNT(*) FROM users)      AS users,
  (SELECT COUNT(*) FROM properties) AS properties,
  (SELECT COUNT(*) FROM viewings)   AS viewings,
  (SELECT COUNT(*) FROM inquiries)  AS inquiries,
  (SELECT COUNT(*) FROM reports)    AS reports;
SELECT id, email, role FROM users;
