# Data Model Documentation

## 1. Legacy Data Structure Analysis

### 1.1 File-Based Storage

The legacy system used plain text files with space-delimited fields:

#### employeeDatabase.txt
```
Format: ID Position FirstName LastName Password
Example: 110001 Admin Harry Larry 1
         110002 Cashier Debra Cooper lehigh2016
```
**Issues:**
- Password stored in plain text
- Name split into two fields (parsing required)
- No data type enforcement
- No unique constraints

#### itemDatabase.txt
```
Format: ID Name Price Quantity
Example: 1000 Potato 1.0 249
         1002 SkirtSteak 15.0 1055
```
**Issues:**
- No distinction between sale/rental items
- Price as string (float parsing required)
- No referential integrity

#### rentalDatabase.txt
```
Format: ID Name Price Quantity
Example: 1000 TheoryOfEverything 30.0 249
         1001 AdventuresOfTomSawyer 40.5 391
```
**Issues:**
- Separate file from sale items
- Same structure, different purpose
- No link to rental transactions

#### userDatabase.txt
```
Format: Phone ItemID,Date,Returned ItemID,Date,Returned ...
Example: 6096515668 1000,6/30/09,true 1022,6/31/11,true
```
**Issues:**
- Highly denormalized (all rentals in one line)
- Date format inconsistent (MM/dd/yy)
- Boolean as string
- No customer details beyond phone

#### couponNumber.txt
```
Format: Code (one per line)
Example: C001
         C002
         ...
         C200
```
**Issues:**
- No discount amount stored (hardcoded 10%)
- No active/inactive status
- No usage tracking

#### saleInvoiceRecord.txt
```
Format: Timestamp
        ItemID ItemName Quantity Total
        ...
        Total with tax: Amount
Example: 2015-11-17 20:33:06.997
         1002 SkirtSteak 3 45.0
         Total with tax: 47.7
```
**Issues:**
- No employee tracking
- No payment method recorded
- No coupon tracking
- Difficult to query

#### employeeLogfile.txt
```
Format: Name (ID Position) logs into/out of POS System. Time: Timestamp
Example: Harry Larry (110001 Admin) logs into POS System. Time: 2015-11-20 11:17:59.748
```
**Issues:**
- Unstructured text format
- Difficult to parse programmatically
- No foreign key to employee

---

## 2. Normalized Database Schema

### 2.1 Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Employee   │       │    Sale     │       │  SaleItem   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │◄──────│ employeeId  │       │ id (PK)     │
│ username    │       │ id (PK)     │◄──────│ saleId (FK) │
│ password    │       │ subtotal    │       │ itemId (FK) │──┐
│ name        │       │ tax         │       │ quantity    │  │
│ position    │       │ discount    │       │ price       │  │
│ createdAt   │       │ total       │       └─────────────┘  │
│ updatedAt   │       │ paymentType │                        │
└──────┬──────┘       │ couponCode  │                        │
       │              │ createdAt   │                        │
       │              └─────────────┘                        │
       │                                                     │
       │              ┌─────────────┐       ┌─────────────┐  │
       │              │   Rental    │       │ RentalItem  │  │
       │              ├─────────────┤       ├─────────────┤  │
       └──────────────│ employeeId  │       │ id (PK)     │  │
                      │ id (PK)     │◄──────│ rentalId(FK)│  │
┌─────────────┐       │ customerId  │       │ itemId (FK) │──┤
│  Customer   │       │ subtotal    │       │ quantity    │  │
├─────────────┤       │ tax         │       │ price       │  │
│ id (PK)     │◄──────│ total       │       │ returned    │  │
│ phone       │       │ paymentType │       └─────────────┘  │
│ createdAt   │       │ dueDate     │                        │
└─────────────┘       │ status      │                        │
                      │ returnedAt  │       ┌─────────────┐  │
                      │ lateFee     │       │    Item     │  │
                      │ createdAt   │       ├─────────────┤  │
                      └─────────────┘       │ id (PK)     │◄─┘
                                            │ name        │
┌─────────────┐       ┌─────────────┐       │ price       │
│EmployeeLog  │       │   Coupon    │       │ quantity    │
├─────────────┤       ├─────────────┤       │ isRental    │
│ id (PK)     │       │ id (PK)     │       │ createdAt   │
│ employeeId  │───────│ code        │       │ updatedAt   │
│ action      │       │ discount    │       └─────────────┘
│ timestamp   │       │ active      │
└─────────────┘       │ createdAt   │       ┌─────────────┐
                      └─────────────┘       │   Return    │
                                            ├─────────────┤
                                            │ id (PK)     │
                                            │ saleId      │
                                            │ rentalId    │
                                            │ reason      │
                                            │ refund      │
                                            │ createdAt   │
                                            └─────────────┘
```

### 2.2 Table Definitions

#### Employee Table
```sql
CREATE TABLE Employee (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  username  TEXT    UNIQUE NOT NULL,
  password  TEXT    NOT NULL,  -- bcrypt hashed
  name      TEXT    NOT NULL,
  position  TEXT    NOT NULL,  -- 'Admin' or 'Cashier'
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME
);
```

#### EmployeeLog Table
```sql
CREATE TABLE EmployeeLog (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  employeeId INTEGER NOT NULL REFERENCES Employee(id),
  action     TEXT    NOT NULL,  -- 'LOGIN' or 'LOGOUT'
  timestamp  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### Item Table
```sql
CREATE TABLE Item (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT    NOT NULL,
  price     REAL    NOT NULL,
  quantity  INTEGER NOT NULL,
  isRental  BOOLEAN DEFAULT FALSE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME
);
```

#### Customer Table
```sql
CREATE TABLE Customer (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  phone     TEXT    UNIQUE NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### Sale Table
```sql
CREATE TABLE Sale (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  employeeId  INTEGER NOT NULL REFERENCES Employee(id),
  subtotal    REAL    NOT NULL,
  tax         REAL    NOT NULL,
  discount    REAL    DEFAULT 0,
  total       REAL    NOT NULL,
  paymentType TEXT    NOT NULL,  -- 'CASH' or 'CARD'
  couponCode  TEXT,
  createdAt   DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### SaleItem Table
```sql
CREATE TABLE SaleItem (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  saleId   INTEGER NOT NULL REFERENCES Sale(id),
  itemId   INTEGER NOT NULL REFERENCES Item(id),
  quantity INTEGER NOT NULL,
  price    REAL    NOT NULL  -- Price at time of sale
);
```

#### Rental Table
```sql
CREATE TABLE Rental (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  customerId  INTEGER NOT NULL REFERENCES Customer(id),
  employeeId  INTEGER NOT NULL REFERENCES Employee(id),
  subtotal    REAL    NOT NULL,
  tax         REAL    NOT NULL,
  total       REAL    NOT NULL,
  paymentType TEXT    NOT NULL,
  dueDate     DATETIME NOT NULL,
  status      TEXT    DEFAULT 'ACTIVE',  -- 'ACTIVE', 'RETURNED', 'OVERDUE'
  createdAt   DATETIME DEFAULT CURRENT_TIMESTAMP,
  returnedAt  DATETIME,
  lateFee     REAL    DEFAULT 0
);
```

#### RentalItem Table
```sql
CREATE TABLE RentalItem (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  rentalId INTEGER NOT NULL REFERENCES Rental(id),
  itemId   INTEGER NOT NULL REFERENCES Item(id),
  quantity INTEGER NOT NULL,
  price    REAL    NOT NULL,
  returned BOOLEAN DEFAULT FALSE
);
```

#### Coupon Table
```sql
CREATE TABLE Coupon (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  code      TEXT    UNIQUE NOT NULL,
  discount  REAL    DEFAULT 0.10,  -- Fixed 10% for legacy compatibility
  active    BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### Return Table
```sql
CREATE TABLE Return (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  saleId    INTEGER REFERENCES Sale(id),
  rentalId  INTEGER REFERENCES Rental(id),
  reason    TEXT    NOT NULL,  -- 'UNSATISFACTORY' or 'RENTAL_RETURN'
  refund    REAL    NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. Data Migration Mapping

### 3.1 Employee Migration

| Legacy Field | New Field | Transformation |
|--------------|-----------|----------------|
| ID (110001) | username | Direct mapping |
| Position | position | Direct mapping |
| FirstName LastName | name | Concatenate with space |
| Password | password | Hash with bcrypt |
| - | id | Auto-generated |
| - | createdAt | Set to migration time |
| - | updatedAt | Set to migration time |

### 3.2 Item Migration

| Legacy Field | New Field | Transformation |
|--------------|-----------|----------------|
| ID | - | Not used (auto-generated) |
| Name | name | Direct mapping |
| Price | price | Parse as float |
| Quantity | quantity | Parse as integer |
| (from file) | isRental | true if from rentalDatabase.txt |

### 3.3 Customer Migration

| Legacy Field | New Field | Transformation |
|--------------|-----------|----------------|
| Phone | phone | Direct mapping |
| - | id | Auto-generated |
| Rental history | → Rental table | Normalized into separate records |

### 3.4 Coupon Migration

| Legacy Field | New Field | Transformation |
|--------------|-----------|----------------|
| Code (C001) | code | Direct mapping |
| - | discount | Fixed 0.10 (10%) |
| - | active | Default true |

---

## 4. Normalization Analysis

### 4.1 First Normal Form (1NF)
**Legacy Violation:** userDatabase.txt stored multiple rental records in a single field.
```
6096515668 1000,6/30/09,true 1022,6/31/11,true
```

**Resolution:** Separate RentalItem table with one record per item.

### 4.2 Second Normal Form (2NF)
**Legacy Violation:** Sale records embedded item details (name, price) that depend on item ID.

**Resolution:** SaleItem references Item table, stores only price at time of sale.

### 4.3 Third Normal Form (3NF)
**Legacy Violation:** Employee log stored derived data (name, position) instead of just employee ID.

**Resolution:** EmployeeLog stores only employeeId, joins to Employee for details.

---

## 5. Data Integrity Constraints

### 5.1 Primary Keys
- All tables have auto-incrementing integer primary keys
- Ensures unique identification of every record

### 5.2 Foreign Keys
| Table | Foreign Key | References |
|-------|-------------|------------|
| EmployeeLog | employeeId | Employee.id |
| Sale | employeeId | Employee.id |
| SaleItem | saleId | Sale.id |
| SaleItem | itemId | Item.id |
| Rental | customerId | Customer.id |
| Rental | employeeId | Employee.id |
| RentalItem | rentalId | Rental.id |
| RentalItem | itemId | Item.id |

### 5.3 Unique Constraints
| Table | Field | Purpose |
|-------|-------|---------|
| Employee | username | Prevent duplicate logins |
| Customer | phone | Identify customers uniquely |
| Coupon | code | Prevent duplicate codes |

### 5.4 Default Values
| Table | Field | Default | Purpose |
|-------|-------|---------|---------|
| Item | isRental | false | Assume sale item |
| Sale | discount | 0 | No discount by default |
| Rental | status | 'ACTIVE' | New rentals are active |
| Rental | lateFee | 0 | No late fee initially |
| RentalItem | returned | false | Not returned initially |
| Coupon | discount | 0.10 | Legacy 10% discount |
| Coupon | active | true | Coupons active by default |

---

## 6. Query Examples

### 6.1 Get Employee Sales
```typescript
const sales = await prisma.sale.findMany({
  where: { employeeId: 1 },
  include: {
    items: { include: { item: true } }
  }
});
```

### 6.2 Get Customer Active Rentals
```typescript
const rentals = await prisma.rental.findMany({
  where: {
    customer: { phone: '5551234567' },
    status: 'ACTIVE'
  },
  include: {
    items: { include: { item: true } }
  }
});
```

### 6.3 Calculate Late Fees
```typescript
const overdueRentals = await prisma.rental.findMany({
  where: {
    status: 'ACTIVE',
    dueDate: { lt: new Date() }
  }
});
```

### 6.4 Sales Report by Date
```typescript
const todaySales = await prisma.sale.aggregate({
  where: {
    createdAt: { gte: startOfDay, lt: endOfDay }
  },
  _sum: { total: true },
  _count: true
});
```

---

## 7. Benefits of Restructured Data

| Aspect | Legacy | Reengineered |
|--------|--------|--------------|
| **Query Speed** | Full file scan | Indexed queries |
| **Data Integrity** | None | Foreign keys, constraints |
| **Concurrent Access** | File locking issues | Transaction support |
| **Data Types** | All strings | Proper types (int, float, date) |
| **Relationships** | Embedded/denormalized | Normalized with joins |
| **Backup** | Copy files | Database dump |
| **Reporting** | Parse files | SQL aggregations |
| **Scalability** | Limited | Can migrate to PostgreSQL |
