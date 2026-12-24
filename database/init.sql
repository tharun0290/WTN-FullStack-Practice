CREATE DATABASE IF NOT EXISTS studentdb;
GRANT ALL ON studentdb.* TO 'campus'@'%';
CREATE DATABASE IF NOT EXISTS coursedb;
GRANT ALL ON coursedb.* TO 'campus'@'%';
CREATE DATABASE IF NOT EXISTS marksdb;
GRANT ALL ON marksdb.* TO 'campus'@'%';
CREATE DATABASE IF NOT EXISTS campusdb;
GRANT ALL ON campusdb.* TO 'campus'@'%';
