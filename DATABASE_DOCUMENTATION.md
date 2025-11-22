# Restaurant Management System - Database Documentation

## 📊 Complete Entity, Trigger & Procedure Reference

---

## 🗂️ ENTITIES (Tables)

### 1. **Restaurant**

**Purpose:** Stores information about restaurant locations/branches

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `restaurantID` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier, starts at 1 |
| `name` | VARCHAR(200) | NOT NULL, UNIQUE | Restaurant name (no duplicates) |
| `address` | VARCHAR(500) | Optional | Street address |
| `city` | VARCHAR(100) | Optional | City name |
| `phone` | VARCHAR(50) | Optional | Phone number, validated: 7-20 chars, allows `[0-9+\-\(\) ]` |
| `created_at` | TIMESTAMP | Default CURRENT_TIMESTAMP | Auto-generated creation time |

**Relationships:**

- One-to-Many: `Restaurant` → `Employee` (RESTRICT on DELETE - can't delete if employees exist)
- One-to-Many: `Restaurant` → `Orders` (CASCADE on DELETE - deletes associated orders)
- One-to-Many: `Restaurant` → `Reservation` (CASCADE on DELETE - deletes associated reservations)

**Validation:**

- Name must be unique
- Phone must match pattern: `^[0-9+\-\(\) ]{7,20}$` or be NULL

---

### 2. **Customer**

**Purpose:** Stores customer/client information

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `customerID` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| `name` | VARCHAR(200) | NOT NULL | Customer name |
| `email` | VARCHAR(255) | UNIQUE, Optional | Email address (must be unique, validated format) |
| `phone` | VARCHAR(50) | Optional | Phone number, validated: 7-20 chars |
| `created_at` | TIMESTAMP | Default CURRENT_TIMESTAMP | Auto-generated creation time |

**Relationships:**

- One-to-Many: `Customer` → `Orders` (CASCADE on DELETE)
- One-to-Many: `Customer` → `Reservation` (CASCADE on DELETE)

**Validation:**

- Email must be unique
- Email format: `^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$` or NULL
- Phone: `^[0-9+\-\(\) ]{7,20}$` or NULL

---

### 3. **Employee**

**Purpose:** Stores employee/staff information

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `employeeID` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| `name` | VARCHAR(200) | NOT NULL | Employee name |
| `address` | VARCHAR(500) | Optional | Home address |
| `salary` | DECIMAL(12,2) | Default 0.00 | Monthly/yearly salary (validated: ≥ 0) |
| `position` | VARCHAR(100) | Optional | Job title (e.g., "Chef", "Waiter") |
| `restaurantID` | INT | NOT NULL, FOREIGN KEY | References Restaurant (RESTRICT DELETE, CASCADE UPDATE) |
| `hired_at` | DATE | Optional | Hire date |
| `created_at` | TIMESTAMP | Default CURRENT_TIMESTAMP | Auto-generated creation time |

**Relationships:**

- Many-to-One: `Employee` → `Restaurant` (RESTRICT on DELETE - can't delete restaurant if employees exist)
- One-to-Many: `Employee` → `Orders` (CASCADE on DELETE)

**Validation:**

- `restaurantID` must exist in Restaurant table
- Salary cannot be negative (enforced by trigger)

---

### 4. **Supplier**

**Purpose:** Stores supplier/vendor information

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `supplierID` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| `name` | VARCHAR(200) | NOT NULL | Supplier company name |
| `contactPerson` | VARCHAR(200) | Optional | Primary contact name |
| `phone` | VARCHAR(50) | Optional | Phone number, validated: 7-20 chars |
| `created_at` | TIMESTAMP | Default CURRENT_TIMESTAMP | Auto-generated creation time |

**Relationships:**

- One-to-Many: `Supplier` → `Menu_Item` (SET NULL on DELETE - menu items lose supplier reference)

**Validation:**

- Phone: `^[0-9+\-\(\) ]{7,20}$` or NULL

---

### 5. **Menu_Item**

**Purpose:** Stores menu items/dishes offered

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `itemID` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| `name` | VARCHAR(200) | NOT NULL | Dish/item name |
| `description` | TEXT | Optional | Item description (ingredients, preparation) |
| `price` | DECIMAL(10,2) | NOT NULL, Default 0.00 | Item price (validated: ≥ 0) |
| `category` | VARCHAR(100) | Optional | Category (e.g., "Pizza", "Pasta", "Dessert") |
| `supplierID` | INT | Optional, FOREIGN KEY | References Supplier (SET NULL on DELETE, CASCADE UPDATE) |
| `created_at` | TIMESTAMP | Default CURRENT_TIMESTAMP | Auto-generated creation time |

**Relationships:**

- Many-to-One: `Menu_Item` → `Supplier` (SET NULL on DELETE)
- One-to-Many: `Menu_Item` → `Order_Item` (RESTRICT on DELETE - can't delete if ordered)

**Validation:**

- Price cannot be negative (enforced by trigger)

**Indexes:**

- `idx_menu_category` on `category` column (for quick filtering by food type)

---

### 6. **Orders**

**Purpose:** Stores customer orders (main order header)

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `orderID` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique order identifier |
| `status` | ENUM | Default 'pending' | Order state: `pending`, `preparing`, `served`, `completed`, `cancelled` |
| `totalAmount` | DECIMAL(12,2) | NOT NULL, Default 0.00 | Total order amount (auto-calculated by trigger) |
| `orderDate` | TIMESTAMP | Default CURRENT_TIMESTAMP | When order was placed |
| `employeeID` | INT | Optional, FOREIGN KEY | References Employee who handled order (CASCADE DELETE/UPDATE) |
| `customerID` | INT | Optional, FOREIGN KEY | References Customer placing order (CASCADE DELETE/UPDATE) |
| `restaurantID` | INT | Optional, FOREIGN KEY | References Restaurant where order placed (CASCADE DELETE/UPDATE) |
| `created_at` | TIMESTAMP | Default CURRENT_TIMESTAMP | Auto-generated creation time |

**Relationships:**

- Many-to-One: `Orders` → `Employee` (CASCADE on DELETE - deletes order if employee deleted)
- Many-to-One: `Orders` → `Customer` (CASCADE on DELETE)
- Many-to-One: `Orders` → `Restaurant` (CASCADE on DELETE)
- One-to-Many: `Orders` → `Order_Item` (CASCADE on DELETE - deletes all items when order deleted)

**Indexes:**

- `idx_order_restaurant_date` on `(restaurantID, orderDate)` (for quick order lookup by restaurant/date)

**Note:** `totalAmount` is automatically calculated by triggers when Order_Item records are added/modified/deleted

---

### 7. **Order_Item** ⭐ (Junction/Bridge Table)

**Purpose:** Links orders to menu items with quantities (order line items)

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `orderID` | INT | PRIMARY KEY (composite), FOREIGN KEY | References Orders (CASCADE DELETE/UPDATE) |
| `itemID` | INT | PRIMARY KEY (composite), FOREIGN KEY | References Menu_Item (RESTRICT DELETE, CASCADE UPDATE) |
| `quantity` | INT | NOT NULL, Default 1 | Number of this item in order (validated: > 0) |
| `priceAtOrder` | DECIMAL(10,2) | NOT NULL | Price snapshot at time of order (prevents price change issues) |

**Relationships:**

- Many-to-One: `Order_Item` → `Orders` (CASCADE on DELETE - removes items when order deleted)
- Many-to-One: `Order_Item` → `Menu_Item` (RESTRICT on DELETE - can't delete menu item if orders exist)

**Key Feature:**

- **Price Snapshot:** `priceAtOrder` stores the price at purchase time, not current Menu_Item price
- If menu item price changes later, order history remains accurate

**Validation:**

- Quantity must be > 0 (enforced by trigger)

---

### 8. **Reservation**

**Purpose:** Stores table reservation bookings

**Columns:**
| Column | Type | Constraints | Purpose |
|--------|------|-----------|---------|
| `reservationID` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| `reservationDate` | DATE | NOT NULL | Date of reservation |
| `reservationTime` | TIME | NOT NULL | Time of reservation |
| `timeCreated` | TIMESTAMP | Default CURRENT_TIMESTAMP | When reservation was made |
| `numberOfPeople` | INT | NOT NULL, Default 1 | Party size (validated: ≥ 1) |
| `status` | ENUM | Default 'booked' | Reservation state: `booked`, `seated`, `cancelled`, `no_show` |
| `customerID` | INT | NOT NULL, FOREIGN KEY | References Customer making reservation (CASCADE DELETE/UPDATE) |
| `restaurantID` | INT | NOT NULL, FOREIGN KEY | References Restaurant for reservation (CASCADE DELETE/UPDATE) |
| `notes` | VARCHAR(1000) | Optional | Special requests (e.g., "Window seat", "Highchair needed") |

**Relationships:**

- Many-to-One: `Reservation` → `Customer` (CASCADE on DELETE)
- Many-to-One: `Reservation` → `Restaurant` (CASCADE on DELETE)

**Validation:**

- Cannot have duplicate reservations for same customer/restaurant/date/time (enforced by trigger)

**Indexes:**

- `idx_reservation_restaurant_date_time` on `(restaurantID, reservationDate, reservationTime)` (for quick availability checking)

---

## 🔄 TRIGGERS (Automated Business Rules)

Triggers are **automatic database operations** that execute when specific events occur (INSERT, UPDATE, DELETE). They enforce data integrity and automate calculations.

### **Category 1: Validation Triggers (BEFORE INSERT/UPDATE)**

#### 1. **trg_employee_salary_positive** (BEFORE INSERT)

```
WHEN: Before a new employee is added
ACTION: Check if salary < 0
IF TRUE: Reject insert with error "Employee salary cannot be negative"
```

**Purpose:** Prevent negative salary entries
**Triggered By:** `INSERT INTO Employee`

#### 2. **trg_employee_salary_positive_up** (BEFORE UPDATE)

```
WHEN: Before an employee's record is updated
ACTION: Check if new salary < 0
IF TRUE: Reject update with error "Employee salary cannot be negative"
```

**Purpose:** Prevent negative salary updates
**Triggered By:** `UPDATE Employee SET salary = ...`

#### 3. **trg_item_price_positive** (BEFORE INSERT)

```
WHEN: Before a new menu item is added
ACTION: Check if price < 0
IF TRUE: Reject insert with error "Menu item price cannot be negative"
```

**Purpose:** Prevent negative menu item prices
**Triggered By:** `INSERT INTO Menu_Item`

#### 4. **trg_item_price_positive_up** (BEFORE UPDATE)

```
WHEN: Before a menu item is updated
ACTION: Check if new price < 0
IF TRUE: Reject update with error "Menu item price cannot be negative"
```

**Purpose:** Prevent negative price updates
**Triggered By:** `UPDATE Menu_Item SET price = ...`

#### 5. **trg_orderitem_quantity_positive** (BEFORE INSERT)

```
WHEN: Before a line item is added to an order
ACTION: Check if quantity ≤ 0
IF TRUE: Reject insert with error "Order item quantity must be positive"
```

**Purpose:** Prevent zero or negative quantities
**Triggered By:** `INSERT INTO Order_Item`

#### 6. **trg_orderitem_quantity_positive_up** (BEFORE UPDATE)

```
WHEN: Before an order line item quantity is changed
ACTION: Check if new quantity ≤ 0
IF TRUE: Reject update with error "Order item quantity must be positive"
```

**Purpose:** Prevent invalid quantity updates
**Triggered By:** `UPDATE Order_Item SET quantity = ...`

#### 7. **trg_reservation_no_duplicate** (BEFORE INSERT)

```
WHEN: Before a new reservation is inserted
ACTION: Check if reservation already exists for:
        - Same customer
        - Same restaurant
        - Same date
        - Same time
        - Status ≠ 'cancelled'
IF EXISTS: Reject insert with error "Duplicate reservation..."
```

**Purpose:** Prevent overbooking same time slot for same customer
**Triggered By:** `INSERT INTO Reservation`
**Scenario:** John tries to book Table for 2 at Central Diner on 2025-11-25 at 19:30. If he already has a non-cancelled reservation for that exact time/place, it's blocked.

---

### **Category 2: Auto-Calculation Triggers (AFTER INSERT/UPDATE/DELETE)**

These triggers automatically recalculate the `Orders.totalAmount` whenever order items change.

#### 8. **trg_orderitem_after_insert** (AFTER INSERT on Order_Item)

```
WHEN: After a line item is added to an order
ACTION: 1. Sum all Order_Item quantities × prices for that order
        2. Update Orders.totalAmount with the sum
```

**Purpose:** Keep order total accurate when items added
**Triggered By:** `INSERT INTO Order_Item` (via `place_order_json` procedure)
**Example:**

- Add 2x Pizza ($10) + 1x Pasta ($12) to Order #5
- Trigger calculates: (2×10) + (1×12) = $32
- Sets Orders.totalAmount = $32

#### 9. **trg_orderitem_after_update** (AFTER UPDATE on Order_Item)

```
WHEN: After a line item quantity is modified
ACTION: Recalculate total for that order (same as insert trigger)
```

**Purpose:** Keep order total accurate when quantities change
**Triggered By:** `UPDATE Order_Item SET quantity = ...`
**Example:**

- Change quantity of Pizza from 2 to 3 in Order #5
- Trigger recalculates: (3×10) + (1×12) = $42
- Updates Orders.totalAmount = $42

#### 10. **trg_orderitem_after_delete** (AFTER DELETE on Order_Item)

```
WHEN: After a line item is removed from an order
ACTION: Recalculate total for that order (sum remaining items)
```

**Purpose:** Keep order total accurate when items removed
**Triggered By:** `DELETE FROM Order_Item`
**Example:**

- Remove Pasta from Order #5 (had Pizza: $20, Pasta: $12)
- Trigger calculates: $20
- Updates Orders.totalAmount = $20

---

## ⚙️ STORED PROCEDURES

Stored procedures are **pre-written SQL programs** that execute server-side. They encapsulate complex business logic.

### **1. make_reservation()**

**Purpose:** Create a table reservation with validation

**Parameters:**

```sql
p_customerID INT        -- Customer making reservation
p_restaurantID INT      -- Restaurant for reservation
p_reservationDate DATE  -- Reservation date (e.g., 2025-11-25)
p_reservationTime TIME  -- Reservation time (e.g., 19:30)
p_numberOfPeople INT    -- Party size
p_notes VARCHAR(1000)   -- Special requests (optional)
```

**Call From:** Backend route `POST /api/reservations/new`

**Logic:**

```
1. Validate numberOfPeople > 0
   ↓ IF NOT → Error: "numberOfPeople must be at least 1"

2. Check for existing reservation (conflict detection):
   - Same customer
   - Same restaurant
   - Same date & time
   - Status ≠ 'cancelled'
   ↓ IF EXISTS → Error: "Conflicting reservation exists"

3. If all validations pass:
   - INSERT new Reservation record with status='booked'
   - Return reservationID to caller
```

**Returns:**

```sql
SELECT LAST_INSERT_ID() AS reservationID;
```

**Example Call:**

```sql
CALL make_reservation(
  1,                    -- customerID
  2,                    -- restaurantID
  '2025-11-25',        -- date
  '19:30:00',          -- time
  4,                    -- numberOfPeople
  'Window seat please'  -- notes
);
-- Returns: reservationID = 123
```

**Trigger Integration:** After INSERT, `Reservation` table triggers also validate (for extra safety)

---

### **2. place_order_json()**

**Purpose:** Create an order with multiple line items from JSON array

**Parameters:**

```sql
p_customerID INT        -- Customer placing order
p_employeeID INT        -- Employee handling order (can be NULL)
p_restaurantID INT      -- Restaurant where order placed
p_items_json JSON       -- Array of items: [{"itemID":1,"qty":2},{"itemID":5,"qty":1}]
```

**Call From:** Backend route `POST /api/orders/place`

**Logic:**

```
1. Parse JSON array length
   ↓ IF length = 0 or NULL → Error: "Items JSON must be a non-empty array"

2. INSERT new Orders record:
   - status = 'pending'
   - totalAmount = 0.00 (will be auto-calculated)
   - orderDate = CURRENT_TIMESTAMP

3. Get newly created orderID

4. LOOP through each item in JSON array:
   a. Extract itemID and qty
      ↓ IF either is NULL → Error: "Each item must contain itemID and qty"

   b. Validate qty > 0
      ↓ IF NOT → Error: "Each item quantity must be positive"

   c. Lookup Menu_Item to get current price
      ↓ IF not found → Error: "Menu item not found (invalid itemID)"

   d. INSERT Order_Item with snapshot price
      (Triggers auto-update Orders.totalAmount)

   e. Move to next item

5. AFTER all items inserted:
   - Recalculate totalAmount (in case triggers didn't)
   - SELECT & return orderID and totalAmount
```

**Returns:**

```sql
SELECT v_orderID AS orderID, totalAmount AS totalAmount;
```

**Example Call:**

```sql
CALL place_order_json(
  1,                              -- customerID
  3,                              -- employeeID
  2,                              -- restaurantID
  '[{"itemID":1,"qty":2},{"itemID":5,"qty":1}]'  -- items
);
-- Returns: orderID = 456, totalAmount = 42.50
```

**Data Flow:**

```
Frontend sends JSON items array
         ↓
Backend receives POST /api/orders/place
         ↓
Backend calls CALL place_order_json()
         ↓
Procedure validates & inserts order header
         ↓
Procedure loops items, inserts each Order_Item
         ↓
TRIGGER trg_orderitem_after_insert fires
         ↓
Trigger recalculates Orders.totalAmount
         ↓
Procedure returns orderID & total to backend
         ↓
Backend sends response to frontend
         ↓
Frontend displays "Order placed! ID: 456, Total: ₹42.50"
```

---

## 🔗 FOREIGN KEY RELATIONSHIPS

### **Reference Actions:**

**ON DELETE / ON UPDATE Options:**

| Action       | Meaning                                               |
| ------------ | ----------------------------------------------------- |
| **CASCADE**  | If parent deleted, automatically delete all children  |
| **SET NULL** | If parent deleted, child foreign key becomes NULL     |
| **RESTRICT** | Cannot delete parent if children exist (error thrown) |

### **Key Relationships:**

```
Restaurant (1) ──────── (Many) Employee
    │
    ├─ ON DELETE: RESTRICT ──> Can't delete restaurant with employees
    └─ ON UPDATE: CASCADE ──> If restaurantID changes, employee updates

Restaurant (1) ──────── (Many) Orders
    └─ ON DELETE: CASCADE ──> Deletes all orders if restaurant deleted

Customer (1) ──────── (Many) Orders
    └─ ON DELETE: CASCADE ──> Deletes all orders if customer deleted

Employee (1) ──────── (Many) Orders
    └─ ON DELETE: CASCADE ──> Deletes all orders if employee deleted

Menu_Item (1) ──────── (Many) Order_Item
    ├─ ON DELETE: RESTRICT ──> Can't delete menu item if ordered
    └─ ON UPDATE: CASCADE ──> Updates propagate

Orders (1) ──────── (Many) Order_Item
    └─ ON DELETE: CASCADE ──> Deletes line items if order deleted

Supplier (1) ──────── (Many) Menu_Item
    └─ ON DELETE: SET NULL ──> Menu items lose supplier reference
```

---

## 📈 INDEXES (Performance Optimization)

Indexes speed up queries by pre-sorting data.

### **Indexes Created:**

```sql
idx_reservation_restaurant_date_time ON Reservation(restaurantID, reservationDate, reservationTime)
-- Use: Fast lookup to check if table available at specific time/date

idx_order_restaurant_date ON Orders(restaurantID, orderDate)
-- Use: Quick retrieval of orders by restaurant and date

idx_menu_category ON Menu_Item(category)
-- Use: Fast filtering menu items by category (e.g., "Pizza", "Pasta")
```

---

## 🛡️ CONSTRAINTS SUMMARY

| Constraint      | Location              | Rule                                                                |
| --------------- | --------------------- | ------------------------------------------------------------------- |
| **UNIQUE**      | Restaurant.name       | No duplicate restaurant names                                       |
| **UNIQUE**      | Customer.email        | No duplicate emails                                                 |
| **CHECK**       | Restaurant.phone      | Pattern: `^[0-9+\-\(\) ]{7,20}$` or NULL                            |
| **CHECK**       | Customer.email        | Pattern: `^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$` or NULL |
| **CHECK**       | Customer.phone        | Pattern: `^[0-9+\-\(\) ]{7,20}$` or NULL                            |
| **CHECK**       | Supplier.phone        | Pattern: `^[0-9+\-\(\) ]{7,20}$` or NULL                            |
| **FOREIGN KEY** | Employee.restaurantID | Must reference valid Restaurant                                     |
| **FOREIGN KEY** | Menu_Item.supplierID  | Must reference valid Supplier (or NULL)                             |
| **FOREIGN KEY** | Orders columns        | Must reference valid customers/employees/restaurants                |
| **PRIMARY KEY** | All tables            | Each row has unique identifier                                      |
| **TRIGGER**     | Employee salary       | Cannot be negative                                                  |
| **TRIGGER**     | Menu_Item price       | Cannot be negative                                                  |
| **TRIGGER**     | Order_Item quantity   | Must be positive (> 0)                                              |
| **TRIGGER**     | Reservation duplicate | No same-time double bookings                                        |

---

## 📋 AUTO_INCREMENT RESET

All tables reset auto-increment to 1 when database is recreated:

```sql
ALTER TABLE Restaurant AUTO_INCREMENT = 1;
ALTER TABLE Supplier AUTO_INCREMENT = 1;
ALTER TABLE Customer AUTO_INCREMENT = 1;
ALTER TABLE Employee AUTO_INCREMENT = 1;
ALTER TABLE Menu_Item AUTO_INCREMENT = 1;
ALTER TABLE Orders AUTO_INCREMENT = 1;
ALTER TABLE Reservation AUTO_INCREMENT = 1;
```

This ensures first inserted record in each table gets ID = 1.

---

## ✨ Design Highlights

1. **Data Integrity:**

   - Triggers validate all monetary values (salary, price)
   - Duplicate reservations prevented
   - Quantity validation ensures valid orders

2. **Business Logic:**

   - Order totals auto-calculated
   - Price snapshots preserve historical accuracy
   - Complex reservation creation handled by procedure

3. **Performance:**

   - Composite indexes for frequent queries
   - Proper foreign key relationships
   - CASCADE deletes clean up automatically

4. **Relationships:**

   - RESTRICT prevents accidental data loss (restaurants with employees)
   - CASCADE cleans up dependent data (orders when customer deleted)
   - SET NULL preserves history (supplier deleted but item remains)

5. **Validation:**
   - Multi-layer: Database + Backend + Frontend checks
   - Email/phone regex validation
   - Business rule enforcement (no duplicate bookings)

---

## 🧪 Example Scenarios

### **Scenario 1: Adding an Employee**

```
User submits form: Name="John", Position="Chef", Salary=50000, Restaurant=1
           ↓
Frontend validates: Name length ✓, Salary ≥ 0 ✓
           ↓
Backend validates: Restaurant ID exists ✓
           ↓
INSERT INTO Employee (name, position, salary, restaurantID) VALUES (...)
           ↓
TRIGGER trg_employee_salary_positive fires
           ↓
IF salary < 0 → REJECT (but validation prevented this)
           ↓
Row inserted successfully ✓
Frontend shows: "Employee added! ID: 42"
```

### **Scenario 2: Placing an Order**

```
Frontend sends: customerID=1, restaurantID=2, items=[{"itemID":5,"qty":2}]
           ↓
Backend calls: CALL place_order_json(1, NULL, 2, '[{"itemID":5,"qty":2}]')
           ↓
Procedure validates: itemID exists ✓, qty > 0 ✓
           ↓
INSERT Orders: orderID=100, totalAmount=0.00
           ↓
INSERT Order_Item: orderID=100, itemID=5, quantity=2, priceAtOrder=15.00
           ↓
TRIGGER trg_orderitem_after_insert fires
           ↓
Recalculate: totalAmount = 2 × 15.00 = 30.00
           ↓
UPDATE Orders SET totalAmount=30.00
           ↓
Procedure returns: orderID=100, totalAmount=30.00
           ↓
Frontend shows: "Order placed! ID: 100, Total: ₹30.00"
```

### **Scenario 3: Duplicate Reservation Attempted**

```
Reservation 1: John, Central Diner, 2025-11-25, 19:30, status='booked'
           ↓
John tries to book again: Same restaurant, same date, same time
           ↓
Frontend sends: customerID=1, restaurantID=2, date=2025-11-25, time=19:30
           ↓
Backend calls: CALL make_reservation(1, 2, '2025-11-25', '19:30', 4, NULL)
           ↓
Procedure checks: SELECT COUNT(*) WHERE customerID=1 AND restaurantID=2
                  AND reservationDate='2025-11-25' AND reservationTime='19:30'
                  AND status <> 'cancelled'
           ↓
Result: 1 row found (existing reservation)
           ↓
SIGNAL error: "Conflicting reservation exists"
           ↓
Frontend shows toast: "Error: Conflicting reservation exists"
```

---

## 🎯 Quick Reference: When Triggers Fire

| Trigger                            | Event              | Checks                |
| ---------------------------------- | ------------------ | --------------------- |
| trg_employee_salary_positive       | INSERT Employee    | salary ≥ 0            |
| trg_employee_salary_positive_up    | UPDATE Employee    | salary ≥ 0            |
| trg_item_price_positive            | INSERT Menu_Item   | price ≥ 0             |
| trg_item_price_positive_up         | UPDATE Menu_Item   | price ≥ 0             |
| trg_orderitem_quantity_positive    | INSERT Order_Item  | qty > 0               |
| trg_orderitem_quantity_positive_up | UPDATE Order_Item  | qty > 0               |
| trg_reservation_no_duplicate       | INSERT Reservation | No duplicate bookings |
| trg_orderitem_after_insert         | INSERT Order_Item  | Recalc order total    |
| trg_orderitem_after_update         | UPDATE Order_Item  | Recalc order total    |
| trg_orderitem_after_delete         | DELETE Order_Item  | Recalc order total    |

---

**Document Version:** 1.0  
**Database Version:** restaurant_system  
**Engine:** InnoDB  
**Character Set:** utf8mb4  
**Last Updated:** 2025-11-10
