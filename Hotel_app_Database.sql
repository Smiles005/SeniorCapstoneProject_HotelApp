sql
-- Create database
CREATE DATABASE IF NOT EXISTS hotel_app;

USE hotel_app;
-- Placehold employee table
CREATE TABLE employee (
    employee_id int PRIMARY KEY,
    emplyee_name varchar(255)
);

-- Roles.
-- Employee  is a place holdneeds to be filled in and hooked up to rest of DB
CREATE TABLE role (
    role_id int PRIMARY KEY,
    role_type varchar(255),
    employee_id int NOT NULL,
    CONSTRAINT fk_employee_id FOREIGN KEY (employee_id) REFERENCES employee (employee_id)
);

CREATE TABLE Manager (
    role_id int PRIMARY KEY,
    perms varchar(255),
    CONSTRAINT fk_manager_role FOREIGN KEY (role_id) REFERENCES role (role_id)
);

CREATE TABLE Inspector (
    role_id int PRIMA RY KEY,
    perms varchar(255),
    CONSTRAINT fk_inspector_role FOREIGN KEY (role_id) REFERENCES role (role_id)
);

CREATE TABLE Maitenance (
    role_id int PRIMARY KEY,
    perms varchar(255),
    CONSTRAINT fk_maintenance_role FOREIGN KEY (role_id) REFERENCES role (role_id)
);

CREATE TABLE Admin (
    role_id int PRIMARY KEY,
    perms varchar(255),
    CONSTRAINT fk_admin_role FOREIGN KEY (role_id) REFERENCES role (role_id)
);

CREATE TABLE Housekeeper (
    role_id int PRIMARY KEY,
    perms varchar(255),
    CONSTRAINT fk_housekeeper_role FOREIGN KEY (role_id) REFERENCES role (role_id)
);

-- Room Inspection. Iffy on this but should work I think maybe probably
