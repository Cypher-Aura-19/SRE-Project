# POS System Diagrams

## PART 1: LEGACY SYSTEM DIAGRAMS

---

## 1. Legacy System Use Case Diagram

```plantuml
@startuml Legacy_UseCase
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor Admin
actor Cashier
actor Customer

rectangle "SG Technologies POS System" {
    usecase "Login to System" as UC1
    usecase "Logout from System" as UC2
    usecase "View Employees" as UC3
    usecase "Add Employee" as UC4
    usecase "Update Employee" as UC5
    usecase "Remove Employee" as UC6
    usecase "Process Sale" as UC7
    usecase "Process Rental" as UC8
    usecase "Process Return" as UC9
    usecase "Apply Coupon" as UC10
    usecase "Process Payment" as UC11
    usecase "View Cashier Interface" as UC12
}

Admin --> UC1
Admin --> UC2
Admin --> UC3
Admin --> UC4
Admin --> UC5
Admin --> UC6
Admin --> UC12

Cashier --> UC1
Cashier --> UC2
Cashier --> UC7
Cashier --> UC8
Cashier --> UC9

UC7 ..> UC10 : <<include>>
UC7 ..> UC11 : <<include>>
UC8 ..> UC11 : <<include>>
UC9 ..> UC11 : <<include>>

Customer ..> UC7 : participates
Customer ..> UC8 : participates
Customer ..> UC9 : participates
@enduml
```

---

## 2. Legacy System Architecture Diagram

```mermaid
flowchart LR
    subgraph UI["Presentation Layer - Java Swing"]
        direction TB
        LI[Login_Interface]
        AI[Admin_Interface]
        AEI[AddEmployee_Interface]
        UEI[UpdateEmployee_Interface]
        CI[Cashier_Interface]
        TI[Transaction_Interface]
        PI[Payment_Interface]
        EI[EnterItem_Interface]
    end

    subgraph BL["Business Logic Layer"]
        direction TB
        POSS[POSSystem]
        EM[EmployeeManagement]
        POSC[POS - Sale]
        POR[POR - Rental]
        POH[POH - Return]
        INV[Inventory]
        MGT[Management]
    end

    subgraph DM["Data Models"]
        direction TB
        EMP[Employee]
        ITM[Item]
        RI[ReturnItem]
    end

    subgraph DB["Data Layer - Text Files"]
        direction TB
        EDB[(employeeDatabase.txt)]
        ELF[(employeeLogfile.txt)]
        IDB[(itemDatabase.txt)]
        RDB[(rentalDatabase.txt)]
        UDB[(userDatabase.txt)]
        CDB[(couponNumber.txt)]
        SIR[(saleInvoiceRecord.txt)]
        RSL[(returnSale.txt)]
    end

    %% UI to Business Logic
    LI --> POSS
    AI --> EM
    AI --> AEI
    AI --> UEI
    AEI --> EM
    UEI --> EM
    CI --> TI
    TI --> POSC
    TI --> POR
    TI --> POH
    TI --> PI
    TI --> EI
    EI --> INV

    %% Business Logic to Data Models
    EM --> EMP
    INV --> ITM
    POH --> RI

    %% Business Logic to Data Files
    POSS --> EDB
    POSS --> ELF
    EM --> EDB
    POSC --> IDB
    POSC --> SIR
    POSC --> CDB
    POR --> RDB
    POR --> UDB
    POH --> RDB
    POH --> UDB
    POH --> RSL
    INV --> IDB
    INV --> RDB
    MGT --> UDB
    INV --> ITM
    MGT --> UDB
```


---

## 3. Legacy Class Diagram

```mermaid
classDiagram
    class Register {
        +main(String[] args)
    }

    class Login_Interface {
        -JTextField username
        -JPasswordField password
        -JButton loginButton
        -JButton exitButton
        -POSSystem System
        +actionPerformed(ActionEvent)
    }

    class POSSystem {
        -String employeeDatabase
        -List~Employee~ employees
        -int index
        -String username
        -String password
        -String name
        +logIn(String, String) int
        +logOut(String)
        +checkTemp() boolean
        +continueFromTemp(long) String
        -readFile()
        -logInToFile()
        -logOutToFile()
    }

    class Admin_Interface {
        -JButton addButton
        -JButton adminButton
        -JButton removeButton
        -JButton updateButton
        -JButton cashierButton
        -JButton LogOutButton
        -JTextArea textShow
        -EmployeeManagement management
        +actionPerformed(ActionEvent)
        -updateTextArea()
    }

    class Cashier_Interface {
        -JButton saleButton
        -JButton rentalButton
        -JButton returnButton
        -JButton LogOutButton
        -POSSystem system1
        +actionPerformed(ActionEvent)
    }

    class EmployeeManagement {
        -String employeeDatabase
        -List~Employee~ employees
        +getEmployeeList() List~Employee~
        +add(String, String, boolean)
        +delete(String) boolean
        +update(String, String, String, String) int
        -readFile()
    }

    class Employee {
        -String username
        -String name
        -String position
        -String password
        +getUsername() String
        +getName() String
        +getPosition() String
        +getPassword() String
        +setName(String)
        +setPosition(String)
        +setPassword(String)
    }

    class PointOfSale {
        <<abstract>>
        #double totalPrice
        #double tax
        #boolean returnSale
        #Inventory inventory
        #List~Item~ databaseItem
        #List~Item~ transactionItem
        +startNew(String) boolean
        +enterItem(int, int) boolean
        +updateTotal() double
        +coupon(String) boolean
        +removeItems(int) boolean
        +getTotal() double
        +creditCard(String) boolean
        +getCart() List~Item~
        +getCartSize() int
        +endPOS(String)* double
        +deleteTempItem(int)*
        +retrieveTemp(String)*
    }

    class POS {
        +deleteTempItem(int)
        +endPOS(String) double
        +retrieveTemp(String)
    }

    class POR {
        -long phoneNum
        +deleteTempItem(int)
        +endPOS(String) double
        +retrieveTemp(String)
    }

    class POH {
        -List~ReturnItem~ returnList
        -long phone
        +deleteTempItem(int)
        +endPOS(String) double
        +retrieveTemp(String)
    }

    class Item {
        -int itemID
        -String itemName
        -float price
        -int amount
        +getItemName() String
        +getItemID() int
        +getPrice() float
        +getAmount() int
        +updateAmount(int)
    }

    class Inventory {
        -static Inventory uniqueInstance
        -Inventory()
        +getInstance()$ Inventory
        +accessInventory(String, List~Item~) boolean
        +updateInventory(String, List~Item~, List~Item~, boolean)
    }

    class Management {
        -String userDatabase
        +checkUser(Long) Boolean
        +getLatestReturnDate(Long) List~ReturnItem~
        +createUser(Long) boolean
        +addRental(long, List~Item~)$
        +updateRentalStatus(long, List~ReturnItem~)
    }

    class ReturnItem {
        -int itemID
        -int daysSinceReturn
        +getItemID() int
        +getDays() int
    }

    Register --> Login_Interface
    Login_Interface --> POSSystem
    Login_Interface --> Admin_Interface
    Login_Interface --> Cashier_Interface
    Admin_Interface --> EmployeeManagement
    Admin_Interface --> Cashier_Interface
    EmployeeManagement --> Employee
    POSSystem --> Employee
    Cashier_Interface --> Transaction_Interface
    PointOfSale <|-- POS
    PointOfSale <|-- POR
    PointOfSale <|-- POH
    PointOfSale --> Inventory
    PointOfSale --> Item
    POH --> Management
    POH --> ReturnItem
    POR --> Management
    Inventory --> Item
```


---

## 4. Legacy Activity/Workflow Diagram - Sale Transaction

```mermaid
flowchart TD
    Start([Start]) --> Login[Employee Login]
    Login --> ValidateCreds{Valid Credentials?}
    ValidateCreds -->|No| ShowError[Show Error Message]
    ShowError --> Login
    ValidateCreds -->|Yes| LogLogin[Log Login to File]
    LogLogin --> CheckRole{Check Role}
    
    CheckRole -->|Admin| AdminInterface[Show Admin Interface]
    CheckRole -->|Cashier| CashierInterface[Show Cashier Interface]
    
    AdminInterface --> CashierView[Access Cashier View]
    CashierView --> CashierInterface
    
    CashierInterface --> SelectOperation{Select Operation}
    
    SelectOperation -->|Sale| StartSale[Start Sale Transaction]
    StartSale --> EnterItem[Enter Item ID + Quantity]
    EnterItem --> ValidateItem{Item Exists?}
    ValidateItem -->|No| ItemError[Show Item Not Found]
    ItemError --> EnterItem
    ValidateItem -->|Yes| CheckStock{Stock Available?}
    CheckStock -->|No| StockError[Show Insufficient Stock]
    StockError --> EnterItem
    CheckStock -->|Yes| AddToCart[Add Item to Cart]
    AddToCart --> UpdateTotal[Update Running Total]
    UpdateTotal --> MoreItems{Add More Items?}
    MoreItems -->|Yes| EnterItem
    MoreItems -->|No| ApplyCoupon{Apply Coupon?}
    
    ApplyCoupon -->|Yes| EnterCoupon[Enter Coupon Code]
    EnterCoupon --> ValidateCoupon{Valid Coupon?}
    ValidateCoupon -->|No| CouponError[Show Invalid Coupon]
    CouponError --> SelectPayment
    ValidateCoupon -->|Yes| ApplyDiscount[Apply 10% Discount]
    ApplyDiscount --> SelectPayment
    ApplyCoupon -->|No| SelectPayment
    
    SelectPayment[Select Payment Method]
    SelectPayment --> PaymentType{Payment Type}
    
    PaymentType -->|Cash| EnterCash[Enter Cash Amount]
    EnterCash --> ValidateCash{Cash >= Total?}
    ValidateCash -->|No| CashError[Show Insufficient Amount]
    CashError --> EnterCash
    ValidateCash -->|Yes| CalculateChange[Calculate Change]
    CalculateChange --> ProcessPayment
    
    PaymentType -->|Card| EnterCard[Enter Card Number]
    EnterCard --> ValidateCard{16 Digits?}
    ValidateCard -->|No| CardError[Show Invalid Card]
    CardError --> EnterCard
    ValidateCard -->|Yes| ProcessPayment
    
    ProcessPayment[Process Payment]
    ProcessPayment --> UpdateInventory[Update Inventory File]
    UpdateInventory --> RecordSale[Record to saleInvoiceRecord.txt]
    RecordSale --> ShowReceipt[Display Receipt]
    ShowReceipt --> End([End])
```

---

## 5. Legacy Activity/Workflow Diagram - Rental Transaction

```mermaid
flowchart TD
    Start([Start Rental]) --> EnterPhone[Enter Customer Phone]
    EnterPhone --> ValidatePhone{10 Digits?}
    ValidatePhone -->|No| PhoneError[Show Invalid Phone]
    PhoneError --> EnterPhone
    ValidatePhone -->|Yes| CheckCustomer{Customer Exists?}
    
    CheckCustomer -->|No| CreateCustomer[Create New Customer]
    CreateCustomer --> SelectItems
    CheckCustomer -->|Yes| SelectItems[Select Rental Items]
    
    SelectItems --> EnterItemID[Enter Item ID + Quantity]
    EnterItemID --> ValidateRentalItem{Item in Rental DB?}
    ValidateRentalItem -->|No| ItemError[Show Item Not Found]
    ItemError --> EnterItemID
    ValidateRentalItem -->|Yes| CheckRentalStock{Stock Available?}
    CheckRentalStock -->|No| StockError[Show Insufficient Stock]
    StockError --> EnterItemID
    CheckRentalStock -->|Yes| AddToRental[Add to Rental Cart]
    AddToRental --> UpdateRentalTotal[Update Total]
    UpdateRentalTotal --> MoreRentals{Add More Items?}
    MoreRentals -->|Yes| EnterItemID
    MoreRentals -->|No| CalculateTax[Calculate Tax 6%]
    
    CalculateTax --> SelectPayment[Select Payment]
    SelectPayment --> ProcessRentalPayment[Process Payment]
    ProcessRentalPayment --> SetDueDate[Set Due Date +14 Days]
    SetDueDate --> UpdateRentalInventory[Update rentalDatabase.txt]
    UpdateRentalInventory --> RecordRental[Record to userDatabase.txt]
    RecordRental --> ShowRentalReceipt[Show Receipt with Due Date]
    ShowRentalReceipt --> End([End])
```


---

## 6. Data Flow Diagram - Level 0 (Context Diagram)

```mermaid
flowchart LR
    Admin((Admin))
    Cashier((Cashier))
    Customer((Customer))
    
    POS[["POS System"]]
    
    Admin -->|Login Credentials| POS
    Admin -->|Employee Data| POS
    POS -->|Employee List| Admin
    POS -->|Login Status| Admin
    
    Cashier -->|Login Credentials| POS
    Cashier -->|Transaction Data| POS
    POS -->|Login Status| Cashier
    POS -->|Receipt/Change| Cashier
    
    Customer -.->|Phone Number| POS
    Customer -.->|Payment| POS
    POS -.->|Receipt| Customer
    POS -.->|Rented Items| Customer
```

---

## 7. Data Flow Diagram - Level 1

```mermaid
flowchart TB
    subgraph External Entities
        Admin((Admin))
        Cashier((Cashier))
        Customer((Customer))
    end
    
    subgraph "POS System Processes"
        P1[[1.0 Authentication]]
        P2[[2.0 Employee Management]]
        P3[[3.0 Sale Processing]]
        P4[[4.0 Rental Processing]]
        P5[[5.0 Return Processing]]
        P6[[6.0 Inventory Management]]
    end
    
    subgraph "Data Stores"
        D1[(D1: employeeDatabase)]
        D2[(D2: itemDatabase)]
        D3[(D3: rentalDatabase)]
        D4[(D4: userDatabase)]
        D5[(D5: couponNumber)]
        D6[(D6: saleInvoiceRecord)]
        D7[(D7: employeeLogfile)]
        D8[(D8: returnSale)]
    end
    
    Admin -->|Credentials| P1
    Cashier -->|Credentials| P1
    P1 -->|Validate| D1
    P1 -->|Log Activity| D7
    P1 -->|Auth Result| Admin
    P1 -->|Auth Result| Cashier
    
    Admin -->|Employee Info| P2
    P2 <-->|CRUD| D1
    P2 -->|Employee List| Admin
    
    Cashier -->|Sale Items| P3
    Customer -.->|Payment| P3
    P3 -->|Validate Coupon| D5
    P3 -->|Get Items| D2
    P3 -->|Update Stock| P6
    P3 -->|Record Sale| D6
    P3 -->|Receipt| Cashier
    
    Cashier -->|Rental Items| P4
    Customer -.->|Phone| P4
    P4 -->|Check Customer| D4
    P4 -->|Get Items| D3
    P4 -->|Update Stock| P6
    P4 -->|Record Rental| D4
    P4 -->|Receipt| Cashier
    
    Cashier -->|Return Info| P5
    Customer -.->|Phone| P5
    P5 -->|Get Rentals| D4
    P5 -->|Update Status| D4
    P5 -->|Update Stock| P6
    P5 -->|Record Return| D8
    P5 -->|Late Fee| Cashier
    
    P6 <-->|Stock| D2
    P6 <-->|Stock| D3
```

---

## PART 2: REENGINEERED SYSTEM DIAGRAMS

---

## 8. New System Architecture Diagram

```mermaid
flowchart TB
    subgraph "Client Browser"
        UI[React UI Components]
        Hooks[Custom Hooks - useAuth]
        State[Local State - useState]
    end
    
    subgraph "Next.js Server"
        subgraph "Presentation Layer"
            Pages[App Router Pages]
            Components[UI Components]
        end
        
        subgraph "API Layer"
            AuthAPI[/api/auth/*]
            EmpAPI[/api/employees/*]
            ItemAPI[/api/items/*]
            SaleAPI[/api/sales/*]
            RentalAPI[/api/rentals/*]
            ReturnAPI[/api/returns/*]
            CouponAPI[/api/coupons/*]
            CustAPI[/api/customers/*]
        end
        
        subgraph "Business Logic Layer"
            Auth[auth.ts - JWT/bcrypt]
            Utils[utils.ts - Calculations]
            Valid[validation.ts - Zod]
        end
        
        subgraph "Data Access Layer"
            Prisma[Prisma ORM Client]
            Schema[schema.prisma]
        end
    end
    
    subgraph "Database"
        SQLite[(SQLite Database)]
    end
    
    UI <-->|HTTP/JSON| Pages
    Hooks --> State
    UI --> Hooks
    
    Pages --> Components
    Pages <-->|REST| AuthAPI
    Pages <-->|REST| EmpAPI
    Pages <-->|REST| ItemAPI
    Pages <-->|REST| SaleAPI
    Pages <-->|REST| RentalAPI
    Pages <-->|REST| ReturnAPI
    Pages <-->|REST| CouponAPI
    Pages <-->|REST| CustAPI
    
    AuthAPI --> Auth
    AuthAPI --> Valid
    EmpAPI --> Auth
    EmpAPI --> Valid
    SaleAPI --> Auth
    SaleAPI --> Utils
    SaleAPI --> Valid
    RentalAPI --> Auth
    RentalAPI --> Utils
    RentalAPI --> Valid
    ReturnAPI --> Auth
    ReturnAPI --> Utils
    
    Auth --> Prisma
    Utils --> Prisma
    Valid --> Prisma
    
    Prisma --> Schema
    Schema --> SQLite
```


---

## 9. MVC / Layered Architecture Diagram

```mermaid
flowchart TB
    subgraph "VIEW - Presentation Layer"
        direction TB
        V1[page.tsx - Login]
        V2[admin/page.tsx - Dashboard]
        V3[admin/employees/page.tsx]
        V4[cashier/page.tsx - Dashboard]
        V5[cashier/sale/page.tsx]
        V6[cashier/rental/page.tsx]
        V7[cashier/return/page.tsx]
        V8[components/ui/*]
        V9[components/layout/sidebar.tsx]
    end
    
    subgraph "CONTROLLER - API Layer"
        direction TB
        C1[api/auth/login/route.ts]
        C2[api/auth/logout/route.ts]
        C3[api/employees/route.ts]
        C4[api/employees/id/route.ts]
        C5[api/items/route.ts]
        C6[api/sales/route.ts]
        C7[api/rentals/route.ts]
        C8[api/returns/route.ts]
        C9[api/coupons/route.ts]
        C10[api/customers/route.ts]
    end
    
    subgraph "MODEL - Business & Data Layer"
        direction TB
        subgraph "Business Logic"
            M1[lib/auth.ts]
            M2[lib/utils.ts]
            M3[lib/validation.ts]
        end
        subgraph "Data Access"
            M4[lib/prisma.ts]
            M5[prisma/schema.prisma]
        end
        subgraph "Database"
            M6[(SQLite - dev.db)]
        end
    end
    
    V1 & V2 & V3 & V4 & V5 & V6 & V7 -->|HTTP Request| C1 & C2 & C3 & C4 & C5 & C6 & C7 & C8 & C9 & C10
    C1 & C2 & C3 & C4 & C5 & C6 & C7 & C8 & C9 & C10 -->|Import| M1 & M2 & M3
    M1 & M2 & M3 -->|Query| M4
    M4 -->|Schema| M5
    M5 -->|SQL| M6
```

---

## 10. Reengineered Class/Module Diagram

```mermaid
classDiagram
    class AuthModule {
        <<module: lib/auth.ts>>
        +generateToken(payload) string
        +verifyToken(token) TokenPayload
        +hashPassword(password) Promise~string~
        +comparePassword(password, hash) Promise~boolean~
        +getTokenFromHeader(header) string
    }

    class TokenPayload {
        <<interface>>
        +id: number
        +username: string
        +name: string
        +position: Admin | Cashier
    }

    class UtilsModule {
        <<module: lib/utils.ts>>
        +TAX_RATE: number
        +RENTAL_DAYS: number
        +LATE_FEE_RATE: number
        +calculateTax(subtotal) number
        +calculateTotal(subtotal, tax, discount) number
        +calculateLateFee(daysLate, price) number
        +getDaysLate(dueDate) number
        +getRentalDueDate() Date
        +apiError(message, status) Response
        +apiSuccess(data, status) Response
        +validateCardNumber(card) boolean
        +validatePhone(phone) boolean
        +formatCurrency(amount) string
        +formatDate(date) string
        +formatPhone(phone) string
    }

    class ValidationModule {
        <<module: lib/validation.ts>>
        +loginSchema: ZodSchema
        +employeeSchema: ZodSchema
        +employeeUpdateSchema: ZodSchema
        +cartItemSchema: ZodSchema
        +saleSchema: ZodSchema
        +rentalSchema: ZodSchema
        +returnSchema: ZodSchema
        +customerSchema: ZodSchema
    }

    class PrismaModule {
        <<module: lib/prisma.ts>>
        +prisma: PrismaClient
    }

    class UseAuthHook {
        <<hook: hooks/useAuth.ts>>
        +user: User
        +token: string
        +loading: boolean
        +logout() Promise~void~
        +authFetch(url, options) Promise~Response~
    }

    class LoginAPI {
        <<route: api/auth/login>>
        +POST(request) Response
    }

    class LogoutAPI {
        <<route: api/auth/logout>>
        +POST(request) Response
    }

    class EmployeesAPI {
        <<route: api/employees>>
        +GET(request) Response
        +POST(request) Response
    }

    class EmployeeByIdAPI {
        <<route: api/employees/id>>
        +GET(request, params) Response
        +PUT(request, params) Response
        +DELETE(request, params) Response
    }

    class SalesAPI {
        <<route: api/sales>>
        +GET(request) Response
        +POST(request) Response
    }

    class RentalsAPI {
        <<route: api/rentals>>
        +GET(request) Response
        +POST(request) Response
    }

    class ReturnsAPI {
        <<route: api/returns>>
        +GET(request) Response
        +POST(request) Response
    }

    AuthModule --> TokenPayload
    LoginAPI --> AuthModule
    LoginAPI --> ValidationModule
    LoginAPI --> PrismaModule
    LogoutAPI --> AuthModule
    LogoutAPI --> PrismaModule
    EmployeesAPI --> AuthModule
    EmployeesAPI --> ValidationModule
    EmployeesAPI --> PrismaModule
    SalesAPI --> AuthModule
    SalesAPI --> UtilsModule
    SalesAPI --> ValidationModule
    SalesAPI --> PrismaModule
    RentalsAPI --> AuthModule
    RentalsAPI --> UtilsModule
    RentalsAPI --> ValidationModule
    RentalsAPI --> PrismaModule
    ReturnsAPI --> AuthModule
    ReturnsAPI --> UtilsModule
    ReturnsAPI --> PrismaModule
    UseAuthHook --> AuthModule
```


---

## 11. Reengineered Activity/Workflow Diagram - Sale Transaction

```mermaid
flowchart TD
    Start([User Opens /cashier/sale]) --> CheckAuth{useAuth Hook}
    CheckAuth -->|No Token| Redirect[Redirect to Login]
    CheckAuth -->|Valid Token| LoadItems[Fetch GET /api/items?rental=false]
    
    LoadItems --> DisplayItems[Display Available Items]
    DisplayItems --> UserAction{User Action}
    
    UserAction -->|Click Item| AddToCart[Add Item to Cart State]
    AddToCart --> UpdateUI[Update Cart UI + Totals]
    UpdateUI --> UserAction
    
    UserAction -->|Remove Item| RemoveFromCart[Remove from Cart State]
    RemoveFromCart --> UpdateUI
    
    UserAction -->|Apply Coupon| ValidateCoupon[POST /api/coupons/validate]
    ValidateCoupon --> CouponResult{Valid?}
    CouponResult -->|Yes| ApplyDiscount[Set discount = 0.10]
    CouponResult -->|No| ShowCouponError[Show Error Message]
    ApplyDiscount --> UpdateUI
    ShowCouponError --> UserAction
    
    UserAction -->|Proceed to Payment| OpenModal[Open Payment Dialog]
    OpenModal --> SelectPayment{Select Payment Type}
    
    SelectPayment -->|Cash| EnterCash[Enter Cash Amount]
    EnterCash --> ValidateCash{cash >= total?}
    ValidateCash -->|No| ShowCashError[Show Insufficient]
    ShowCashError --> EnterCash
    ValidateCash -->|Yes| ShowChange[Display Change Amount]
    ShowChange --> ConfirmPayment
    
    SelectPayment -->|Card| EnterCard[Enter 16-digit Card]
    EnterCard --> ValidateCard{16 digits?}
    ValidateCard -->|No| ShowCardError[Show Invalid Card]
    ShowCardError --> EnterCard
    ValidateCard -->|Yes| ConfirmPayment
    
    ConfirmPayment[Click Confirm Payment]
    ConfirmPayment --> PostSale[POST /api/sales]
    
    PostSale --> APIProcess{API Processing}
    
    subgraph "API Route Processing"
        APIProcess --> VerifyToken[Verify JWT Token]
        VerifyToken --> ValidateInput[Zod Schema Validation]
        ValidateInput --> CheckStock[Check Item Stock]
        CheckStock --> CalcTotals[Calculate Subtotal/Tax/Total]
        CalcTotals --> Transaction[Prisma Transaction]
        Transaction --> CreateSale[Create Sale Record]
        CreateSale --> CreateItems[Create SaleItem Records]
        CreateItems --> UpdateStock[Decrement Item Quantities]
        UpdateStock --> ReturnResponse[Return Sale + Change]
    end
    
    ReturnResponse --> ShowSuccess[Show Success Alert]
    ShowSuccess --> NavigateBack[Navigate to /cashier]
    NavigateBack --> End([End])
```

---

## 12. Reengineered Activity/Workflow Diagram - Rental Transaction

```mermaid
flowchart TD
    Start([User Opens /cashier/rental]) --> CheckAuth{useAuth Hook}
    CheckAuth -->|Invalid| Redirect[Redirect to Login]
    CheckAuth -->|Valid| LoadRentalItems[Fetch GET /api/items?rental=true]
    
    LoadRentalItems --> DisplayItems[Display Rental Items]
    DisplayItems --> SelectItems[User Selects Items]
    SelectItems --> AddToCart[Add to Cart State]
    AddToCart --> UpdateTotals[Calculate Subtotal + Tax]
    UpdateTotals --> MoreItems{Add More?}
    MoreItems -->|Yes| SelectItems
    MoreItems -->|No| ProceedCheckout[Click Proceed to Checkout]
    
    ProceedCheckout --> OpenModal[Open Checkout Dialog]
    OpenModal --> EnterPhone[Enter Customer Phone]
    EnterPhone --> ClickVerify[Click Verify Button]
    ClickVerify --> CheckCustomer[GET /api/customers?phone=xxx]
    
    CheckCustomer --> CustomerExists{Customer Exists?}
    CustomerExists -->|Yes| ShowExisting[Show Existing Customer]
    CustomerExists -->|No| ShowNew[Show New Customer Will Be Created]
    
    ShowExisting --> SelectPayment
    ShowNew --> SelectPayment[Select Payment Method]
    
    SelectPayment --> PaymentType{Cash or Card?}
    PaymentType -->|Cash| ProcessCash[Enter Cash Amount]
    PaymentType -->|Card| ProcessCard[Enter Card Number]
    
    ProcessCash --> ConfirmRental
    ProcessCard --> ConfirmRental[Click Complete Rental]
    
    ConfirmRental --> PostRental[POST /api/rentals]
    
    subgraph "API Processing"
        PostRental --> VerifyJWT[Verify Token]
        VerifyJWT --> ValidateSchema[Validate with rentalSchema]
        ValidateSchema --> FindOrCreateCustomer[Find/Create Customer]
        FindOrCreateCustomer --> ValidateStock[Check Rental Stock]
        ValidateStock --> CalcTax[Calculate Tax 6%]
        CalcTax --> SetDueDate[Set Due Date +14 Days]
        SetDueDate --> PrismaTransaction[Prisma Transaction]
        PrismaTransaction --> CreateRental[Create Rental Record]
        CreateRental --> CreateRentalItems[Create RentalItem Records]
        CreateRentalItems --> DecrementStock[Decrement Quantities]
        DecrementStock --> ReturnRental[Return Rental Data]
    end
    
    ReturnRental --> ShowReceipt[Show Receipt with Due Date]
    ShowReceipt --> Navigate[Navigate to /cashier]
    Navigate --> End([End])
```


---

## 13. ERD / Database Schema Diagram

```mermaid
erDiagram
    Employee {
        int id PK
        string username UK
        string password
        string name
        string position
        datetime createdAt
        datetime updatedAt
    }
    
    EmployeeLog {
        int id PK
        int employeeId FK
        string action
        datetime timestamp
    }
    
    Item {
        int id PK
        string name
        float price
        int quantity
        boolean isRental
        datetime createdAt
        datetime updatedAt
    }
    
    Customer {
        int id PK
        string phone UK
        datetime createdAt
    }
    
    Sale {
        int id PK
        int employeeId FK
        float subtotal
        float tax
        float discount
        float total
        string paymentType
        string couponCode
        datetime createdAt
    }
    
    SaleItem {
        int id PK
        int saleId FK
        int itemId FK
        int quantity
        float price
    }
    
    Rental {
        int id PK
        int customerId FK
        int employeeId FK
        float subtotal
        float tax
        float total
        string paymentType
        datetime dueDate
        string status
        datetime createdAt
        datetime returnedAt
        float lateFee
    }
    
    RentalItem {
        int id PK
        int rentalId FK
        int itemId FK
        int quantity
        float price
        boolean returned
    }
    
    Coupon {
        int id PK
        string code UK
        float discount
        boolean active
        datetime createdAt
    }
    
    Return {
        int id PK
        int saleId FK
        int rentalId FK
        string reason
        float refund
        datetime createdAt
    }
    
    Employee ||--o{ EmployeeLog : "logs"
    Employee ||--o{ Sale : "processes"
    Employee ||--o{ Rental : "processes"
    
    Sale ||--o{ SaleItem : "contains"
    Item ||--o{ SaleItem : "sold_in"
    
    Customer ||--o{ Rental : "rents"
    Rental ||--o{ RentalItem : "contains"
    Item ||--o{ RentalItem : "rented_in"
    
    Sale ||--o| Return : "returned"
    Rental ||--o| Return : "returned"
    
    Coupon }o..o| Sale : "applied_to"
```

---

## 14. Component Diagram

```mermaid
flowchart TB
    subgraph "Frontend Components"
        subgraph "Pages"
            LP[LoginPage]
            ADP[AdminDashboard]
            AEP[AdminEmployees]
            CDP[CashierDashboard]
            CSP[CashierSale]
            CRP[CashierRental]
            CRTP[CashierReturn]
        end
        
        subgraph "Layout Components"
            SB[Sidebar]
        end
        
        subgraph "UI Components"
            BTN[Button]
            INP[Input]
            CRD[Card]
            TBL[Table]
            DLG[Dialog]
            BDG[Badge]
            AVT[Avatar]
        end
        
        subgraph "Hooks"
            UAH[useAuth]
        end
    end
    
    subgraph "API Components"
        subgraph "Auth Routes"
            ALR[login/route.ts]
            ALOR[logout/route.ts]
        end
        
        subgraph "Resource Routes"
            ER[employees/route.ts]
            EIR[employees/id/route.ts]
            IR[items/route.ts]
            SR[sales/route.ts]
            RR[rentals/route.ts]
            RTR[returns/route.ts]
            CR[coupons/route.ts]
            CVR[coupons/validate/route.ts]
            CUR[customers/route.ts]
        end
    end
    
    subgraph "Library Components"
        AUTH[auth.ts]
        UTILS[utils.ts]
        VALID[validation.ts]
        PRISM[prisma.ts]
    end
    
    subgraph "Data Layer"
        SCHEMA[schema.prisma]
        DB[(SQLite DB)]
    end
    
    LP --> UAH
    ADP --> UAH
    ADP --> SB
    AEP --> UAH
    AEP --> SB
    CDP --> UAH
    CDP --> SB
    CSP --> UAH
    CSP --> SB
    CRP --> UAH
    CRP --> SB
    CRTP --> UAH
    CRTP --> SB
    
    SB --> BTN
    AEP --> TBL
    AEP --> DLG
    CSP --> CRD
    CSP --> DLG
    
    ALR --> AUTH
    ALR --> VALID
    ALR --> PRISM
    
    ER --> AUTH
    ER --> VALID
    ER --> PRISM
    
    SR --> AUTH
    SR --> UTILS
    SR --> VALID
    SR --> PRISM
    
    RR --> AUTH
    RR --> UTILS
    RR --> VALID
    RR --> PRISM
    
    RTR --> AUTH
    RTR --> UTILS
    RTR --> PRISM
    
    PRISM --> SCHEMA
    SCHEMA --> DB
```


---

## 15. Sequence Diagram - Login Flow

```plantuml
@startuml Login_Sequence
hide footbox
skinparam sequenceMessageAlign center

actor User as U
participant "LoginPage" as LP
participant "/api/auth/login" as API
participant "auth.ts" as Auth
participant "validation.ts" as Valid
database "Prisma/SQLite" as DB

U -> LP: Enter username & password
U -> LP: Click Login
LP -> API: POST {username, password}

API -> Valid: loginSchema.safeParse(body)
Valid --> API: Validation result

alt Validation Failed
    API --> LP: 400 {error: message}
    LP --> U: Show error
end

API -> DB: findUnique({username})
DB --> API: Employee or null

alt Employee Not Found
    API --> LP: 401 {error: Invalid credentials}
    LP --> U: Show error
end

API -> Auth: comparePassword(password, hash)
Auth --> API: boolean

alt Password Invalid
    API --> LP: 401 {error: Invalid credentials}
    LP --> U: Show error
end

API -> DB: create EmployeeLog {LOGIN}
API -> Auth: generateToken(payload)
Auth --> API: JWT token

API --> LP: 200 {token, employee}
LP -> LP: localStorage.setItem(token, user)
LP -> LP: router.push(/admin or /cashier)
LP --> U: Show Dashboard
@enduml
```

---

## 16. Sequence Diagram - Sale Transaction

```plantuml
@startuml Sale_Sequence
hide footbox
skinparam sequenceMessageAlign center

actor Cashier as U
participant "SalePage" as SP
participant "/api/sales" as API
participant "auth.ts" as Auth
participant "utils.ts" as Utils
database "Prisma/SQLite" as DB

U -> SP: Add items to cart
U -> SP: Apply coupon (optional)
U -> SP: Click Proceed to Payment
U -> SP: Select Cash/Card
U -> SP: Enter payment details
U -> SP: Click Confirm

SP -> API: POST {items, paymentType, couponCode, cashAmount/cardNumber}

API -> Auth: verifyToken(token)
Auth --> API: TokenPayload

alt Invalid Token
    API --> SP: 401 Unauthorized
end

API -> API: Validate with saleSchema

API -> DB: findMany Items
DB --> API: Items with stock

loop For each cart item
    API -> API: Check stock availability
end

alt Insufficient Stock
    API --> SP: 400 {error: Insufficient stock}
end

opt Coupon Provided
    API -> DB: findUnique Coupon
    DB --> API: Coupon or null
    API -> API: Apply 10% discount
end

API -> Utils: calculateTax(subtotal)
Utils --> API: tax amount
API -> Utils: calculateTotal(subtotal, tax)
Utils --> API: total

API -> DB: $transaction start
API -> DB: create Sale
DB --> API: Sale record

loop For each item
    API -> DB: create SaleItem
    API -> DB: update Item quantity
end

API -> DB: $transaction commit

API --> SP: 201 {sale, change}
SP --> U: Show success + change
SP -> SP: Navigate to /cashier
@enduml
```

---

## 17. Comparison: Legacy vs Reengineered Architecture

```mermaid
flowchart LR
    subgraph "Legacy Architecture"
        direction TB
        L1[Java Swing UI]
        L2[Business Logic in UI]
        L3[File I/O Classes]
        L4[.txt Files]
        
        L1 --> L2
        L2 --> L3
        L3 --> L4
    end
    
    subgraph "Reengineered Architecture"
        direction TB
        R1[React Components]
        R2[Next.js API Routes]
        R3[Business Logic lib/]
        R4[Prisma ORM]
        R5[SQLite Database]
        
        R1 -->|HTTP| R2
        R2 --> R3
        R3 --> R4
        R4 --> R5
    end
    
    L1 -.->|Modernized to| R1
    L2 -.->|Separated into| R2
    L2 -.->|Extracted to| R3
    L3 -.->|Replaced by| R4
    L4 -.->|Migrated to| R5
```

---

## Summary

| Diagram | Purpose |
|---------|---------|
| 1. Legacy Use Case | Shows actors and their interactions with legacy system |
| 2. Legacy Architecture | Monolithic structure with tight coupling |
| 3. Legacy Class | Java class relationships and inheritance |
| 4-5. Legacy Activity | Sale and Rental workflow in legacy system |
| 6-7. DFD Level 0/1 | Data flow through legacy system |
| 8. New Architecture | Layered web application structure |
| 9. MVC Diagram | Clear separation of View, Controller, Model |
| 10. Module Diagram | TypeScript modules and their relationships |
| 11-12. New Activity | Reengineered workflows with API calls |
| 13. ERD | Normalized database schema |
| 14. Component | All system components and dependencies |
| 15-16. Sequence | Detailed interaction flows |
| 17. Comparison | Side-by-side architecture comparison |
