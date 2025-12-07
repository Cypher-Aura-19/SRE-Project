# SG Technologies POS System

Reengineered Point of Sale system - modernized from legacy Java Swing application to Next.js 14 web application.

## Reengineering Scope

This project is a **reengineering** of the original Java POS system, preserving all original functionality while modernizing:
- **Data Storage**: .txt files → SQLite database with Prisma ORM
- **UI Technology**: Java Swing → Next.js + React + Tailwind CSS
- **Architecture**: Monolithic desktop app → Web-based client-server
- **Code Quality**: Improved structure, readability, and maintainability

**No new business features were added** - the system performs the same operations as the legacy version.

## Features (Matching Legacy System)

### Authentication
- Employee login with username/password
- Role-based access: Admin or Cashier
- Login/logout activity logging

### Admin Functions
- View all employees
- Add new employee (Cashier or Admin)
- Update employee (name, password, position)
- Remove employee by ID
- Access Cashier view

### Cashier Functions
- **Sale Transaction**: Add items, apply coupon (10% discount), calculate tax (6%), process payment (Cash/Card)
- **Rental Transaction**: Customer phone verification, 14-day rental period, payment processing
- **Return Transaction**: 
  - Rental Return: Late fee calculation (10% per day overdue)
  - Unsatisfactory Return: Refund processing

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Prisma ORM with SQLite
- Tailwind CSS + shadcn/ui
- JWT Authentication
- Zod Validation

## Quick Start

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Create database and apply schema
npm run db:push

# Seed with sample data (matches legacy data format)
npx tsx prisma/seed.ts

# Start development server
npm run dev
```

Open http://localhost:3000

## Login Credentials (Matching Legacy System)

### Admin Accounts
| Username | Password | Name |
|----------|----------|------|
| 110001 | 1 | Harry Larry |
| 110003 | lehigh2017 | Clayton Watson |
| 110005 | 110 | Amy Adams |

### Cashier Accounts
| Username | Password | Name |
|----------|----------|------|
| 110002 | lehigh2016 | Debra Cooper |
| 110004 | lehigh2018 | Seth Moss |
| 110006 | lehigh | Mike Spears |

## Project Structure

```
pos-system/
├── prisma/
│   ├── schema.prisma    # Database schema (replaces .txt files)
│   └── seed.ts          # Sample data (matches legacy format)
├── src/
│   ├── app/
│   │   ├── api/         # REST API routes
│   │   ├── admin/       # Admin dashboard & employee management
│   │   ├── cashier/     # Sale, Rental, Return transactions
│   │   └── page.tsx     # Login page
│   ├── components/
│   │   ├── layout/      # Sidebar navigation
│   │   └── ui/          # UI components
│   ├── hooks/
│   │   └── useAuth.ts   # Authentication hook
│   └── lib/
│       ├── auth.ts      # JWT utilities
│       ├── prisma.ts    # Database client
│       ├── utils.ts     # Tax, late fee calculations
│       └── validation.ts # Input validation
└── .env                 # Environment config
```

## Data Migration

The seed script creates data matching the legacy .txt file formats:

| Legacy File | New Table | Description |
|-------------|-----------|-------------|
| employeeDatabase.txt | Employee | Staff accounts |
| employeeLogfile.txt | EmployeeLog | Login/logout records |
| itemDatabase.txt | Item (isRental=false) | Sale items (groceries) |
| rentalDatabase.txt | Item (isRental=true) | Rental items (movies/books) |
| userDatabase.txt | Customer + Rental | Customer rental history |
| couponNumber.txt | Coupon | Discount codes (C001-C200, 10% off) |
| saleInvoiceRecord.txt | Sale + SaleItem | Sales transactions |
| returnSale.txt | Return | Return records |

## Business Rules (Preserved from Legacy)

- **Tax Rate**: 6% (Pennsylvania)
- **Coupon Discount**: Fixed 10% off (codes C001-C200)
- **Rental Period**: 14 days
- **Late Fee**: 10% of rental price per day overdue
- **Phone Validation**: 10 digits required
- **Card Validation**: 16 digits required
