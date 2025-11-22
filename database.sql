-- DROP / CREATE / USE database
DROP DATABASE IF EXISTS restaurant_system;
CREATE DATABASE restaurant_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE restaurant_system;

-- =========================
-- TABLES
-- =========================

-- Restaurant
CREATE TABLE Restaurant (
  restaurantID INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL UNIQUE,
  address VARCHAR(500),
  city VARCHAR(100),
  phone VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_restaurant_phone CHECK (phone IS NULL OR phone REGEXP '^[0-9+\\-\\(\\) ]{7,20}$')
) ENGINE=InnoDB;

-- Supplier
CREATE TABLE Supplier (
  supplierID INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  contactPerson VARCHAR(200),
  phone VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_supplier_phone CHECK (phone IS NULL OR phone REGEXP '^[0-9+\\-\\(\\) ]{7,20}$')
) ENGINE=InnoDB;

-- Customer
CREATE TABLE Customer (
  customerID INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_customer_email CHECK (email IS NULL OR email REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$'),
  CONSTRAINT chk_customer_phone CHECK (phone IS NULL OR phone REGEXP '^[0-9+\\-\\(\\) ]{7,20}$')
) ENGINE=InnoDB;

-- Employee
CREATE TABLE Employee (
  employeeID INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  address VARCHAR(500),
  salary DECIMAL(12,2) DEFAULT 0.00,
  position VARCHAR(100),
  restaurantID INT NOT NULL,
  hired_at DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_employee_restaurant FOREIGN KEY (restaurantID)
    REFERENCES Restaurant(restaurantID)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Menu_Item
CREATE TABLE Menu_Item (
  itemID INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  category VARCHAR(100),
  supplierID INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_item_supplier FOREIGN KEY (supplierID)
    REFERENCES Supplier(supplierID)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Orders (avoid keyword conflict)
CREATE TABLE Orders (
  orderID INT AUTO_INCREMENT PRIMARY KEY,
  status ENUM('pending','preparing','served','completed','cancelled') NOT NULL DEFAULT 'pending',
  totalAmount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  orderDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  employeeID INT,
  customerID INT,
  restaurantID INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_employee FOREIGN KEY (employeeID)
    REFERENCES Employee(employeeID)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_order_customer FOREIGN KEY (customerID)
    REFERENCES Customer(customerID)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_order_restaurant FOREIGN KEY (restaurantID)
    REFERENCES Restaurant(restaurantID)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Order_Item (junction table)
CREATE TABLE Order_Item (
  orderID INT NOT NULL,
  itemID INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  priceAtOrder DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (orderID, itemID),
  CONSTRAINT fk_orderitem_order FOREIGN KEY (orderID)
    REFERENCES Orders(orderID)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_orderitem_item FOREIGN KEY (itemID)
    REFERENCES Menu_Item(itemID)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Reservation
CREATE TABLE Reservation (
  reservationID INT AUTO_INCREMENT PRIMARY KEY,
  reservationDate DATE NOT NULL,
  reservationTime TIME NOT NULL,
  timeCreated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  numberOfPeople INT NOT NULL DEFAULT 1,
  status ENUM('booked','seated','cancelled','no_show') NOT NULL DEFAULT 'booked',
  customerID INT NOT NULL,
  restaurantID INT NOT NULL,
  notes VARCHAR(1000),
  CONSTRAINT fk_reservation_customer FOREIGN KEY (customerID)
    REFERENCES Customer(customerID)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_reservation_restaurant FOREIGN KEY (restaurantID)
    REFERENCES Restaurant(restaurantID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Indexes
CREATE INDEX idx_reservation_restaurant_date_time ON Reservation(restaurantID, reservationDate, reservationTime);
CREATE INDEX idx_order_restaurant_date ON Orders(restaurantID, orderDate);
CREATE INDEX idx_menu_category ON Menu_Item(category);

-- =========================
-- TRIGGERS
-- =========================

DELIMITER $$

-- Employee salary validation
CREATE TRIGGER trg_employee_salary_positive BEFORE INSERT ON Employee
FOR EACH ROW
BEGIN
  IF NEW.salary < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Employee salary cannot be negative';
  END IF;
END$$

CREATE TRIGGER trg_employee_salary_positive_up BEFORE UPDATE ON Employee
FOR EACH ROW
BEGIN
  IF NEW.salary < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Employee salary cannot be negative';
  END IF;
END$$

-- Menu_Item price validation
CREATE TRIGGER trg_item_price_positive BEFORE INSERT ON Menu_Item
FOR EACH ROW
BEGIN
  IF NEW.price < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Menu item price cannot be negative';
  END IF;
END$$

CREATE TRIGGER trg_item_price_positive_up BEFORE UPDATE ON Menu_Item
FOR EACH ROW
BEGIN
  IF NEW.price < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Menu item price cannot be negative';
  END IF;
END$$

-- Order_Item quantity validation
CREATE TRIGGER trg_orderitem_quantity_positive BEFORE INSERT ON Order_Item
FOR EACH ROW
BEGIN
  IF NEW.quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order item quantity must be positive';
  END IF;
END$$

CREATE TRIGGER trg_orderitem_quantity_positive_up BEFORE UPDATE ON Order_Item
FOR EACH ROW
BEGIN
  IF NEW.quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order item quantity must be positive';
  END IF;
END$$

-- Prevent duplicate reservations
CREATE TRIGGER trg_reservation_no_duplicate BEFORE INSERT ON Reservation
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1 FROM Reservation r
    WHERE r.customerID = NEW.customerID
      AND r.restaurantID = NEW.restaurantID
      AND r.reservationDate = NEW.reservationDate
      AND r.reservationTime = NEW.reservationTime
      AND r.status <> 'cancelled'
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Duplicate reservation for this customer at same restaurant/date/time';
  END IF;
END$$

-- Auto-update order total
CREATE TRIGGER trg_orderitem_after_insert AFTER INSERT ON Order_Item
FOR EACH ROW
BEGIN
  UPDATE Orders
    SET totalAmount = (
      SELECT IFNULL(SUM(quantity * priceAtOrder), 0.00)
      FROM Order_Item WHERE orderID = NEW.orderID
    )
  WHERE orderID = NEW.orderID;
END$$

CREATE TRIGGER trg_orderitem_after_update AFTER UPDATE ON Order_Item
FOR EACH ROW
BEGIN
  UPDATE Orders
    SET totalAmount = (
      SELECT IFNULL(SUM(quantity * priceAtOrder), 0.00)
      FROM Order_Item WHERE orderID = NEW.orderID
    )
  WHERE orderID = NEW.orderID;
END$$

CREATE TRIGGER trg_orderitem_after_delete AFTER DELETE ON Order_Item
FOR EACH ROW
BEGIN
  UPDATE Orders
    SET totalAmount = (
      SELECT IFNULL(SUM(quantity * priceAtOrder), 0.00)
      FROM Order_Item WHERE orderID = OLD.orderID
    )
  WHERE orderID = OLD.orderID;
END$$

DELIMITER ;

-- =========================
-- STORED PROCEDURES
-- =========================

DELIMITER $$

CREATE PROCEDURE make_reservation (
  IN p_customerID INT,
  IN p_restaurantID INT,
  IN p_reservationDate DATE,
  IN p_reservationTime TIME,
  IN p_numberOfPeople INT,
  IN p_notes VARCHAR(1000)
)
BEGIN
  DECLARE v_conflict INT DEFAULT 0;

  IF p_numberOfPeople <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'numberOfPeople must be at least 1';
  END IF;

  SELECT COUNT(*) INTO v_conflict FROM Reservation
    WHERE customerID = p_customerID
      AND restaurantID = p_restaurantID
      AND reservationDate = p_reservationDate
      AND reservationTime = p_reservationTime
      AND status <> 'cancelled';

  IF v_conflict > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Conflicting reservation exists';
  END IF;

  INSERT INTO Reservation (reservationDate, reservationTime, numberOfPeople, status, customerID, restaurantID, notes)
  VALUES (p_reservationDate, p_reservationTime, p_numberOfPeople, 'booked', p_customerID, p_restaurantID, p_notes);

  SELECT LAST_INSERT_ID() AS reservationID;
END$$

CREATE PROCEDURE place_order_json (
  IN p_customerID INT,
  IN p_employeeID INT,
  IN p_restaurantID INT,
  IN p_items_json JSON
)
BEGIN
  DECLARE v_orderID INT;
  DECLARE v_len INT DEFAULT 0;
  DECLARE v_idx INT DEFAULT 0;
  DECLARE v_itemID INT;
  DECLARE v_qty INT;
  DECLARE v_price DECIMAL(10,2);

  SET v_len = JSON_LENGTH(p_items_json);

  IF v_len IS NULL OR v_len = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Items JSON must be a non-empty array';
  END IF;

  INSERT INTO Orders (status, totalAmount, employeeID, customerID, restaurantID)
  VALUES ('pending', 0.00, p_employeeID, p_customerID, p_restaurantID);

  SET v_orderID = LAST_INSERT_ID();

  WHILE v_idx < v_len DO
    SET v_itemID = JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', v_idx, '].itemID')));
    SET v_qty    = JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', v_idx, '].qty')));

    IF v_itemID IS NULL OR v_qty IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Each item must contain itemID and qty';
    END IF;

    IF CAST(v_qty AS SIGNED) <= 0 THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Each item quantity must be positive';
    END IF;

    SELECT price INTO v_price FROM Menu_Item WHERE itemID = v_itemID;
    IF v_price IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Menu item not found (invalid itemID)';
    END IF;

    INSERT INTO Order_Item (orderID, itemID, quantity, priceAtOrder)
    VALUES (v_orderID, v_itemID, v_qty, v_price);

    SET v_idx = v_idx + 1;
  END WHILE;

  UPDATE Orders
    SET totalAmount = (SELECT IFNULL(SUM(quantity * priceAtOrder), 0.00) FROM Order_Item WHERE orderID = v_orderID)
  WHERE orderID = v_orderID;

  SELECT v_orderID AS orderID, (SELECT totalAmount FROM Orders WHERE orderID = v_orderID) AS totalAmount;
END$$

DELIMITER ;
