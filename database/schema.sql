-- Create database and a least-privilege application user before running migrations.
CREATE DATABASE sundaram_bakery CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- Example only; change password and restrict host appropriately:
-- CREATE USER 'bakery_user'@'localhost' IDENTIFIED BY 'REPLACE_WITH_LONG_RANDOM_PASSWORD';
-- GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
-- ON sundaram_bakery.* TO 'bakery_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Tables are managed from SQLAlchemy models using Flask-Migrate:
-- flask db init
-- flask db migrate -m "initial schema"
-- flask db upgrade
