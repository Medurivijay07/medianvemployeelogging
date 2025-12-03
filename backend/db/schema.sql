CREATE DATABASE employee_logging_db;

\c employee_logging_db;

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL
);

CREATE TABLE logs (
  id SERIAL PRIMARY KEY,
  log_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  operation CHAR(1) NOT NULL
);
