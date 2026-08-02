-- ToolShare Server - סכמת בסיס הנתונים (4 טבלאות עצמאיות, ללא foreign keys ביניהן)
-- יש להריץ פעם אחת ב-phpMyAdmin על בסיס הנתונים amitma2_toolshare (אותו בסיס נתונים מהפרויקט הקודם).
-- הטבלה tools כבר קיימת מהפרויקט הקודם (תכנות WEB) - השורה שלה כאן היא ליצירה מחדש בלבד אם צריך.

-- 1) משתמשים - הרשמה/התחברות
CREATE TABLE IF NOT EXISTS users (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username       VARCHAR(50)  NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  city           VARCHAR(100) NOT NULL,
  neighborhood   VARCHAR(100) NOT NULL,
  birth_year     INT          NOT NULL,
  occupation     VARCHAR(100) NOT NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2) כלים (זהה במבנה לטבלה מהפרויקט הקודם - tools)
CREATE TABLE IF NOT EXISTS tools (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tool_name         VARCHAR(100) NOT NULL,
  category          VARCHAR(50)  NOT NULL,
  description       TEXT         NOT NULL,
  condition_status  VARCHAR(50)  NOT NULL,
  deposit_amount    INT          NOT NULL DEFAULT 0,
  owner_name        VARCHAR(100) NOT NULL,
  phone             VARCHAR(20)  NOT NULL,
  neighborhood      VARCHAR(100) NOT NULL,
  notes             TEXT         NULL,
  created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3) ביקורות / פידבק - טבלה עצמאית, שם הכלי נשמר כטקסט חופשי (לא foreign key)
CREATE TABLE IF NOT EXISTS reviews (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tool_name      VARCHAR(100) NOT NULL,
  reviewer_name  VARCHAR(100) NOT NULL,
  rating         TINYINT UNSIGNED NOT NULL,
  comment        TEXT         NOT NULL,
  neighborhood   VARCHAR(100) NOT NULL,
  would_recommend TINYINT(1)  NOT NULL DEFAULT 1,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4) טיפים לתחזוקת כלים - טבלה עצמאית
CREATE TABLE IF NOT EXISTS maintenance_tips (
  id                     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tool_category          VARCHAR(50)  NOT NULL,
  title                  VARCHAR(150) NOT NULL,
  tip_text               TEXT         NOT NULL,
  difficulty_level       VARCHAR(20)  NOT NULL,
  author_name            VARCHAR(100) NOT NULL,
  estimated_time_minutes INT          NOT NULL,
  created_at             TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
