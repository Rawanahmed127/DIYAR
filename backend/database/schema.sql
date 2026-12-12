-- =====================================================================
--  Diyar Real Estate — MySQL schema   (شغّليه في MySQL Workbench)
--  File > Open SQL Script > schema.sql > اضغطي ⚡ (Execute)
-- =====================================================================
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS diyar
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE diyar;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS contact_messages, reports, saved_searches, notifications,
  inquiry_messages, inquiries, viewings, favorites, property_images, properties,
  sessions, email_codes, users;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------- المستخدمين ----------
CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(80)  NOT NULL,
  last_name     VARCHAR(80)  NOT NULL DEFAULT '',
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone         VARCHAR(30)  NULL,
  city          VARCHAR(80)  NULL,
  language      VARCHAR(20)  NOT NULL DEFAULT 'العربية',
  role          ENUM('buyer','owner','admin') NOT NULL DEFAULT 'buyer',
  status        ENUM('active','pending','suspended') NOT NULL DEFAULT 'active',
  email_verified TINYINT(1)  NOT NULL DEFAULT 0,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role_status (role, status)
) ENGINE=InnoDB;

-- أكواد التحقق (تأكيد الإيميل / استرجاع كلمة المرور)
CREATE TABLE email_codes (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(190) NOT NULL,
  purpose    ENUM('verify_email','reset_password') NOT NULL,
  code_hash  VARCHAR(255) NOT NULL,
  attempts   TINYINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  used       TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_codes (email, purpose)
) ENGINE=InnoDB;

-- جلسات تسجيل الدخول (صفحة الأمان: الأجهزة المتصلة)
CREATE TABLE sessions (
  id          CHAR(36) PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  device      VARCHAR(190) NOT NULL DEFAULT 'جهاز غير معروف',
  ip          VARCHAR(64)  NULL,
  revoked     TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_active TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sessions_user (user_id)
) ENGINE=InnoDB;

-- ---------- العقارات ----------
CREATE TABLE properties (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_id      INT UNSIGNED NOT NULL,
  title         VARCHAR(190) NOT NULL,
  deal          ENUM('sale','rent') NOT NULL DEFAULT 'sale',
  type          ENUM('villa','apartment','duplex','townhouse','studio') NOT NULL DEFAULT 'apartment',
  city          VARCHAR(80)  NOT NULL,
  district      VARCHAR(120) NOT NULL DEFAULT '',
  `condition`   VARCHAR(60)  NOT NULL DEFAULT 'جاهز للسكن',
  beds          TINYINT UNSIGNED NOT NULL DEFAULT 1,
  baths         TINYINT UNSIGNED NOT NULL DEFAULT 1,
  area          INT UNSIGNED NOT NULL DEFAULT 0,
  furnished     VARCHAR(40)  NOT NULL DEFAULT 'غير مفروش',
  description   TEXT NULL,
  amenities     JSON NULL,
  price         DECIMAL(14,2) NOT NULL DEFAULT 0,
  payment       VARCHAR(60)  NOT NULL DEFAULT 'دفع نقدي',
  flex          VARCHAR(60)  NOT NULL DEFAULT 'قابل للتفاوض',
  -- draft | pending | active | inactive | rejected
  status        ENUM('draft','pending','active','inactive','rejected') NOT NULL DEFAULT 'draft',
  -- أي عملية معلّقة لحد موافقة الأدمن
  request_type  ENUM('new','edit','delete','deactivate','activate') NULL,
  reject_reason VARCHAR(190) NULL,
  reject_note   TEXT NULL,
  decision_note VARCHAR(500) NULL,
  featured      TINYINT(1) NOT NULL DEFAULT 0,
  views         INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_prop_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_prop_status (status, request_type),
  INDEX idx_prop_search (deal, type, city, price),
  INDEX idx_prop_owner (owner_id)
) ENGINE=InnoDB;

CREATE TABLE property_images (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id INT UNSIGNED NOT NULL,
  url         VARCHAR(500) NOT NULL,
  position    TINYINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_img_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  INDEX idx_img_prop (property_id, position)
) ENGINE=InnoDB;

CREATE TABLE favorites (
  user_id     INT UNSIGNED NOT NULL,
  property_id INT UNSIGNED NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, property_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- المعاينات ----------
CREATE TABLE viewings (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id INT UNSIGNED NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  view_date   DATE NOT NULL,
  time_slot   VARCHAR(20) NOT NULL,
  type        ENUM('in-person','video') NOT NULL DEFAULT 'in-person',
  status      ENUM('pending','confirmed','cancelled','done') NOT NULL DEFAULT 'pending',
  name        VARCHAR(120) NOT NULL,
  phone       VARCHAR(30)  NOT NULL,
  notes       VARCHAR(500) NULL,
  cancel_reason VARCHAR(255) NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_view_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT fk_view_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_view_user (user_id, status),
  INDEX idx_view_slot (property_id, view_date, time_slot)
) ENGINE=InnoDB;

-- ---------- الاستفسارات ----------
CREATE TABLE inquiries (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id INT UNSIGNED NOT NULL,
  buyer_id    INT UNSIGNED NULL,
  from_name   VARCHAR(120) NOT NULL,
  from_email  VARCHAR(190) NOT NULL,
  owner_read  TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_inq_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT fk_inq_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_inq_prop (property_id)
) ENGINE=InnoDB;

CREATE TABLE inquiry_messages (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  inquiry_id INT UNSIGNED NOT NULL,
  sender     ENUM('buyer','owner') NOT NULL,
  body       TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_inq FOREIGN KEY (inquiry_id) REFERENCES inquiries(id) ON DELETE CASCADE,
  INDEX idx_msg_inq (inquiry_id)
) ENGINE=InnoDB;

-- ---------- التنبيهات / البحث المحفوظ ----------
CREATE TABLE notifications (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  type       VARCHAR(30)  NOT NULL DEFAULT 'system',
  title      VARCHAR(190) NOT NULL,
  body       VARCHAR(500) NOT NULL DEFAULT '',
  link       VARCHAR(190) NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user (user_id, is_read, created_at)
) ENGINE=InnoDB;

CREATE TABLE saved_searches (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  title      VARCHAR(150) NOT NULL,
  filters    JSON NOT NULL,
  alerts     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ss_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ss_user (user_id)
) ENGINE=InnoDB;

-- ---------- البلاغات / التواصل ----------
CREATE TABLE reports (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  property_id INT UNSIGNED NULL,
  reporter_id INT UNSIGNED NULL,
  reason      VARCHAR(190) NOT NULL,
  details     TEXT NULL,
  status      ENUM('open','resolved','dismissed') NOT NULL DEFAULT 'open',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rep_prop FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  CONSTRAINT fk_rep_user FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_rep_status (status)
) ENGINE=InnoDB;

CREATE TABLE contact_messages (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  email      VARCHAR(190) NOT NULL,
  subject    VARCHAR(190) NULL,
  message    TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
