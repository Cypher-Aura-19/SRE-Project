# POS System Architecture Documentation

## 1. Architecture Overview

### 1.1 Legacy Architecture (Java Swing)

```
┌─────────────────────────────────────────────────────────────┐
│                    MONOLITHIC DESKTOP APP                    │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐   │
│  │              UI LAYER (Java Swing)                   │   │
│  │  Login_Interface, Admin_Interface, Cashier_Interface │   │
│  │  Transaction_Interface, Payment_Interface            │   │
│  │  EnterItem_Interface, AddEmployee_Interface          │   │
│  └──────────────────────┬──────────────────────────────┘   │
│                         │ TIGHT COUPLING                    │
│  ┌──────────────────────▼──────────────────────────────┐   │
│  │           BUSINESS LOGIC (Mixed in UI)               │   │
│  │  POSSystem, PointOfSale, POS, POR, POH              │   │
│  │  EmployeeManagement, Management, Inventory           │   │
│  └──────────────────────┬──────────────────────────────┘   │
│                         │ DIRECT FILE ACCESS                │
│  ┌──────────────────────▼──────────────────────────────┐   │
│  │              DATA LAYER (.txt Files)                 │   │
│  │  employeeDatabase.txt, itemDatabase.txt              │   │
│  │  rentalDatabase.txt, userDatabase.txt                │   │
│  │  couponNumber.txt, saleInvoiceRecord.txt             │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

**Legacy Architecture Problems:**
- UI and business logic tightly coupled
- No separation of concerns
- Direct file I/O in business classes
- No data validation layer
- No authentication security
- Single-user desktop limitation

---

### 1.2 Reengineered Architecture (Next.js)

```
┌─────────────────────────────────────────────────────────────┐
│                    WEB APPLICATION                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │           PRESENTATION LAYER (React/Next.js)         │    │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │    │
│  │  │   Pages     │ │ Components  │ │   Hooks     │    │    │
│  │  │  /admin/*   │ │  /ui/*      │ │  useAuth    │    │    │
│  │  │  /cashier/* │ │  /layout/*  │ │             │    │    │
│  │  │  /page.tsx  │ │             │ │             │    │    │
│  │  └─────────────┘ └─────────────┘ └─────────────┘    │    │
│  └──────────────────────┬──────────────────────────────┘    │
│                         │ HTTP/REST                          │
│  ┌──────────────────────▼──────────────────────────────┐    │
│  │              API LAYER (Next.js API Routes)          │    │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │    │
│  │  │ /api/auth/* │ │/api/sales/* │ │/api/rentals │    │    │
│  │  │ /api/       │ │/api/returns │ │/api/items   │    │    │
│  │  │ employees/* │ │/api/coupons │ │/api/customer│    │    │
│  │  └─────────────┘ └─────────────┘ └─────────────┘    │    │
│  └──────────────────────┬──────────────────────────────┘    │
│                         │ IMPORTS                            │
│  ┌──────────────────────▼──────────────────────────────┐    │
│  │           BUSINESS LOGIC LAYER (/lib)                │    │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │    │
│  │  │   auth.ts   │ │  utils.ts   │ │validation.ts│    │    │
│  │  │ JWT/bcrypt  │ │ Tax, Fees   │ │ Zod schemas │    │    │
│  │  │ Token mgmt  │ │ Formatting  │ │ Input valid │    │    │
│  │  └─────────────┘ └─────────────┘ └─────────────┘    │    │
│  └──────────────────────┬──────────────────────────────┘    │
│                         │ PRISMA ORM                         │
│  ┌──────────────────────▼──────────────────────────────┐    │
│  │              DATA ACCESS LAYER (Prisma)              │    │
│  │  ┌─────────────┐ ┌─────────────────────────────┐    │    │
│  │  │ prisma.ts   │ │     schema.prisma           │    │    │
│  │  │ Singleton   │ │  Employee, Item, Sale       │    │    │
│  │  │ Client      │ │  Rental, Customer, Coupon   │    │    │
│  │  └─────────────┘ └─────────────────────────────┘    │    │
│  └──────────────────────┬──────────────────────────────┘    │
│                         │ SQL                                │
│  ┌──────────────────────▼──────────────────────────────┐    │
│  │              DATABASE LAYER (SQLite)                 │    │
│  │                   dev.db                             │    │
│  │  Normalized tables with referential integrity        │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Layer Responsibilities

### 2.1 Presentation Layer
**Location:** `src/app/`, `src/components/`, `src/hooks/`

**Responsibilities:**
- Render user interface
- Handle user interactions
- Manage local UI state
- Call API endpoints
- Display data and feedback

**Key Files:**
| File | Purpose |
|------|---------|
| `app/page.tsx` | Login page |
| `app/admin/page.tsx` | Admin dashboard |
| `app/cashier/page.tsx` | Cashier dashboard |
| `app/cashier/sale/page.tsx` | Sale transaction UI |
| `app/cashier/rental/page.tsx` | Rental transaction UI |
| `app/cashier/return/page.tsx` | Return transaction UI |
| `components/layout/sidebar.tsx` | Navigation component |
| `hooks/useAuth.ts` | Authentication state hook |

### 2.2 API Layer
**Location:** `src/app/api/`

**Responsibilities:**
- Handle HTTP requests
- Authenticate requests (JWT)
- Validate input data
- Orchestrate business operations
- Return appropriate responses

**Key Routes:**
| Route | Methods | Purpose |
|-------|---------|---------|
| `/api/auth/login` | POST | User authentication |
| `/api/auth/logout` | POST | Session termination |
| `/api/employees` | GET, POST | Employee management |
| `/api/employees/[id]` | GET, PUT, DELETE | Single employee ops |
| `/api/items` | GET | Item listing (read-only) |
| `/api/sales` | GET, POST | Sales transactions |
| `/api/rentals` | GET, POST | Rental transactions |
| `/api/returns` | GET, POST | Return processing |
| `/api/coupons/validate` | POST | Coupon validation |
| `/api/customers` | GET, POST | Customer management |

### 2.3 Business Logic Layer
**Location:** `src/lib/`

**Responsibilities:**
- Implement business rules
- Perform calculations
- Validate data
- Handle authentication logic

**Key Modules:**
| Module | Purpose | Functions |
|--------|---------|-----------|
| `auth.ts` | Authentication | `generateToken`, `verifyToken`, `hashPassword`, `comparePassword` |
| `utils.ts` | Business calculations | `calculateTax`, `calculateLateFee`, `getRentalDueDate`, `validateCardNumber` |
| `validation.ts` | Input validation | Zod schemas for all entities |
| `prisma.ts` | Database client | Singleton Prisma instance |

### 2.4 Data Access Layer
**Location:** `prisma/`

**Responsibilities:**
- Define data schema
- Manage database connections
- Execute queries
- Handle transactions

**Schema Models:**
| Model | Replaces | Purpose |
|-------|----------|---------|
| Employee | employeeDatabase.txt | Staff accounts |
| EmployeeLog | employeeLogfile.txt | Audit trail |
| Item | itemDatabase.txt + rentalDatabase.txt | Inventory |
| Customer | userDatabase.txt | Customer records |
| Sale | saleInvoiceRecord.txt | Sale transactions |
| SaleItem | (embedded in Sale) | Sale line items |
| Rental | userDatabase.txt | Rental transactions |
| RentalItem | (embedded in Rental) | Rental line items |
| Coupon | couponNumber.txt | Discount codes |
| Return | returnSale.txt | Return records |

---

## 3. Design Patterns Applied

### 3.1 Singleton Pattern
**Implementation:** `src/lib/prisma.ts`
```typescript
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };
export const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```
**Purpose:** Ensure single database connection across all requests.

### 3.2 Repository Pattern (via Prisma ORM)
**Implementation:** All API routes use Prisma client
```typescript
// Example: Employee repository operations
await prisma.employee.findUnique({ where: { username } });
await prisma.employee.create({ data: { ... } });
await prisma.employee.update({ where: { id }, data: { ... } });
await prisma.employee.delete({ where: { id } });
```
**Purpose:** Abstract data access from business logic.

### 3.3 Factory Pattern
**Implementation:** API response helpers in `src/lib/utils.ts`
```typescript
export function apiError(message: string, status: number = 400) {
  return Response.json({ error: message }, { status });
}
export function apiSuccess<T>(data: T, status: number = 200) {
  return Response.json(data, { status });
}
```
**Purpose:** Standardize API response creation.

### 3.4 Strategy Pattern
**Implementation:** Payment processing in sale/rental routes
```typescript
if (paymentType === 'CASH') {
  // Cash payment strategy
  if (cashAmount < total) return apiError('Insufficient cash');
  change = cashAmount - total;
} else {
  // Card payment strategy
  if (!validateCardNumber(cardNumber)) return apiError('Invalid card');
}
```
**Purpose:** Handle different payment methods uniformly.

### 3.5 Observer Pattern (React)
**Implementation:** `src/hooks/useAuth.ts`
```typescript
useEffect(() => {
  // Observe authentication state changes
  const storedToken = localStorage.getItem('token');
  // React to changes...
}, [router, requiredRole]);
```
**Purpose:** React to authentication state changes.

### 3.6 MVC Pattern
**Implementation:** Next.js App Router structure
- **Model:** Prisma schema + lib modules
- **View:** React components in app/ and components/
- **Controller:** API route handlers

---

## 4. Data Flow

### 4.1 Authentication Flow
```
┌──────────┐    POST /api/auth/login    ┌──────────┐
│  Login   │ ─────────────────────────► │   API    │
│   Page   │                            │  Route   │
└──────────┘                            └────┬─────┘
     ▲                                       │
     │                                       ▼
     │                              ┌────────────────┐
     │                              │  auth.ts       │
     │                              │ comparePassword│
     │                              │ generateToken  │
     │                              └────────┬───────┘
     │                                       │
     │                                       ▼
     │                              ┌────────────────┐
     │                              │    Prisma      │
     │                              │ findUnique()   │
     │                              │ create(log)    │
     │                              └────────┬───────┘
     │                                       │
     │         { token, employee }           │
     └───────────────────────────────────────┘
```

### 4.2 Sale Transaction Flow
```
┌──────────┐   POST /api/sales    ┌──────────┐
│   Sale   │ ───────────────────► │   API    │
│   Page   │   { items, payment } │  Route   │
└──────────┘                      └────┬─────┘
     ▲                                 │
     │                                 ▼
     │                        ┌────────────────┐
     │                        │  validation.ts │
     │                        │  saleSchema    │
     │                        └────────┬───────┘
     │                                 │
     │                                 ▼
     │                        ┌────────────────┐
     │                        │   utils.ts     │
     │                        │ calculateTax() │
     │                        │ calculateTotal │
     │                        └────────┬───────┘
     │                                 │
     │                                 ▼
     │                        ┌────────────────┐
     │                        │    Prisma      │
     │                        │ $transaction() │
     │                        │ - create sale  │
     │                        │ - update items │
     │                        └────────┬───────┘
     │                                 │
     │      { sale, change }           │
     └─────────────────────────────────┘
```

---

## 5. Security Architecture

### 5.1 Authentication
- JWT tokens with 8-hour expiration
- Tokens stored in localStorage (client-side)
- Bearer token authentication for all API calls

### 5.2 Password Security
- Passwords hashed with bcrypt (cost factor 10-12)
- Plain text passwords never stored or logged

### 5.3 Authorization
- Role-based access control (Admin/Cashier)
- API routes verify token and check role
- Admin can access Cashier functions
- Cashier cannot access Admin functions

### 5.4 Input Validation
- All inputs validated with Zod schemas
- Type coercion and sanitization
- Detailed error messages for invalid input

---

## 6. Comparison Table

| Aspect | Legacy | Reengineered | Improvement |
|--------|--------|--------------|-------------|
| **Architecture** | Monolithic | Layered (4-tier) | Separation of concerns |
| **UI Technology** | Java Swing | React/Next.js | Modern, responsive |
| **Data Storage** | .txt files | SQLite + Prisma | ACID, integrity |
| **Authentication** | File-based | JWT + bcrypt | Secure, stateless |
| **Validation** | Manual parsing | Zod schemas | Type-safe, declarative |
| **API** | None (desktop) | REST API | Decoupled, testable |
| **State Management** | Class fields | React hooks | Predictable, reactive |
| **Error Handling** | Try-catch, silent | Structured responses | User feedback |
| **Concurrency** | Single-user | Multi-user | Scalable |
| **Deployment** | Desktop install | Web server | Accessible anywhere |
| **Maintainability** | Low (coupled) | High (modular) | Easier changes |
| **Testability** | Difficult | Easy (isolated) | Better quality |

---

## 7. Justification of Design Decisions

### 7.1 Why Next.js?
- Server-side rendering for performance
- API routes eliminate need for separate backend
- File-based routing simplifies structure
- Built-in TypeScript support
- Large ecosystem and community

### 7.2 Why Prisma ORM?
- Type-safe database queries
- Auto-generated client from schema
- Migration support
- Works with multiple databases
- Excellent developer experience

### 7.3 Why SQLite?
- Zero configuration
- Single file database
- Sufficient for POS workload
- Easy to backup and migrate
- Can upgrade to PostgreSQL if needed

### 7.4 Why Zod for Validation?
- TypeScript-first design
- Runtime validation
- Automatic type inference
- Composable schemas
- Clear error messages

### 7.5 Why JWT for Authentication?
- Stateless (no session storage)
- Self-contained (includes user info)
- Industry standard
- Works across services
- Easy to implement

---

## 8. Scalability Considerations

### 8.1 Current Limitations
- SQLite single-writer limitation
- In-memory session (localStorage)
- No caching layer

### 8.2 Future Improvements (if needed)
- Migrate to PostgreSQL for concurrent writes
- Add Redis for session/cache
- Implement connection pooling
- Add load balancer for multiple instances
- Implement rate limiting

The current architecture is appropriate for a single-store POS system and can be scaled if business requirements grow.
