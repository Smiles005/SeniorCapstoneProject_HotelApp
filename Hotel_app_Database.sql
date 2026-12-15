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
-- work orders

-- Accidentally merged this into oblivion.
CREATE TABLE work_order (
    work_order_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    CONSTRAINT fk_create_by FOREIGN KEY (employee_id) REFERENCES Employee(employee_id),
    CONSTRAINT fk_closed_by FOREIGN KEY (employee_id) REFERENCES Employee(employee_id),
    room_number 	INT UNSIGNED NOT NULL,
    urgent 			BOOLEAN NOT NULL,
    date_created 	DATETIME NOT NULL,
    date_closed 	DATETIME NOT NULL,
    description 	TEXT NOT NULL,
    file_upload 	MEDIUMBLOB, -- 16-ish megabyte blob for a photo of the problem (or something)
    closing_notes 	TEXT,
    state 			ENUM("open", "denied", "assigned","completed"), -- work order states
);
-- Room Inspection. Iffy on this but should work I think maybe probably
