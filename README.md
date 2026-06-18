# Finaura Personal Finance & REST API Documentation

---

## 1. Project Title
**Finaura: Full-Stack Personal Finance & Expense Tracker with Node.js, Express, and MySQL Database Integration**  
*An Advanced Corporate Internship Capstone Project submitted by Mahalakshmi Dev (Full Stack Intern)*

---

## 2. Project Overview
Finaura is a comprehensive, multi-module, full-stack personal finance application designed to empower users to manage their financial life efficiently. The application consists of a visually stunning and responsive React and Tailwind-based client-side application working in harmony with a robust, scalable, high-performance Node.js / Express REST API. 

The system provides robust tracking mechanisms for income, expenses, category spending limits, and timeline-based savings milestone targets. To meet the critical objectives of Internship Task 4 (User Management API) and Task 5 (Database Integration), the backend was fully refactored to replace temporary in-memory arrays with a real MySQL connection pool containing automatic table bootstrapping and an intelligent resilient software-level database emulator fallback. This design ensures that the API can operate with zero-downtime reliability under any local database connection state while logging real SQL queries and parameters for testing.

---

## 3. Project Objectives
*   **Architect a Robust CRUD Engine:** Deliver a modular Express REST API that cleanly decouples routing, controller business logic, and database access models.
*   **Integrate Relational MySQL Database:** Design high-performance queries to handle structured representations of users, transactions (income/expense), category budgets, and savings goals.
*   **Establish Enterprise Reliability:** Implement an smart database adapter layer that handles production pool connectivity, graceful fallbacks, and comprehensive debug logging.
*   **Enforce Strict Input Validation:** Secure endpoints with parameterized queries to prevent SQL injections and strict payload assertion constraints.
*   **Maximize Clean Architecture Conventions:** Keep components decoupled using standard naming conventions and folder structures to facilitate easy cross-team parallel development.

---

## 4. Problem Statement
Many personal financial workflows suffer from a lack of clean, unified integration. Desktop budgets require manual entry, bank integrations are notoriously rigid, and cross-platform syncing is slow. To solve this, developers require a unified RESTful standard schema to record actions. 

Furthermore, during development, backend systems are highly prone to crashing or failing to start because of local database connection timeouts or missing environment configurations on development boxes. The core engineering challenge was to design a production-grade backend that executes compliant relational transactions while remaining highly testable, self-repairing on cold starts, and fully documented.

---

## 5. Project Features
1.  **Multi-User Sandbox Engine:** Dynamic isolation where financial transactions, budget trackers, and goals are strictly correlated to specific owner ID tags.
2.  **Flexible Expense and Income Tracker:** Create, read, update, and delete income/expense flows tagged with categories, custom titles, dates, and amounts.
3.  **Real-time Budget Monitoring:** Monthly category expenditure limit caps that proactively prevent duplicate monthly budgets for single users.
4.  **Savings Goal Roadmap Trackers:** Milestone configurations mapping targeted amounts, actual saved balances, and targeted achievement dates.
5.  **Multi-State Query Dispatcher:** Seamless database pooling configuration with instant diagnostic logging that supports both direct MySQL deployment and localized testing modes.

---

## 6. User Management Module
This module directs core intern and user profile registrations. Key operations include checking for duplicate registration emails, tracking role attributes (e.g., *Full Stack Intern*, *Software Engineer*), recording numeric age metrics, and capturing instant database registration timestamps.

*   **Primary Controller:** `/backend/controllers/userController.js`
*   **Internal Actions:**
    *   `getUsers(req, res)`: Aggregates and returns list of user rows in ascending ID order.
    *   `getUserById(req, res)`: Performs explicit parameter parsing and returns specific records or structured 404 notifications.
    *   `createUser(req, res)`: Checks email uniqueness and executes inserts.
    *   `updateUser(req, res)`: Manages partial changes via dynamic inline parameter mapping.
    *   `deleteUser(req, res)`: Purges user data safely.

---

## 7. Expense Management Module
This module handles all core transactions. Transactions represent currency movements divided into two explicit categories: `expense` and `income`.

*   **Primary Controller:** `/backend/controllers/transactionController.js`
*   **Key Field Validations:**
    *   **Amount:** Must be a positive decimal currency value.
    *   **Type:** Enumerated strictly to `income` or `expense`.
    *   **Owner Correlation:** Requires an active `ownerId` string parameter to isolate entries across the sandbox.

---

## 8. Dashboard Module
The Finaura client utilizes a responsive dashboard layout to display rich financial diagnostics:
*   **Net Balance Counter:** Calculates liquid wealth as `SUM(income) - SUM(expenses)`.
*   **Budget Progress Ring:** Reads the threshold limit amount and overlays the cumulative expense sum within selected categories to flag overspending.
*   **Savings Milestone Projections:** Automatically scales goal cards using percentage completion trackers calculated dynamically via: `(currentSaved / targetAmount) * 100`.

---

## 9. System Architecture
```
┌────────────────────────────────────────────────────────┐
│                   Finaura Client UI                    │
│            (React Single Page Application)             │
│            Runs on Port 3000 (Vite Dev Server)         │
└───────────────────────────┬────────────────────────────┘
                            │ (HTTP REST Requests)
                            ▼
┌────────────────────────────────────────────────────────┐
│                  Finaura Express API                    │
│                 Runs on Port 5001 / 3000               │
└──────────────┬──────────────────────────┬──────────────┘
               │                          │
               ▼ (Normal Connection)      ▼ (Fallback Emulation)
┌──────────────────────────────┐  ┌──────────────────────────────┐
│        MySQL Server          │  │   SQL Sandbox Emulator       │
│      Port 3306 (Docker/VM)    │  │   Logs SQL commands & values │
│      InnoDB Relational Store │  │   Maintains mock state in mem│
└──────────────────────────────┘  └──────────────────────────────┘
```

---

## 10. Application Workflow
1.  **Server Boots:** Init script invokes `initDb()`.
2.  **Database Diagnostic:** Connection is verified against configured environment variables.
    *   If **MySQL is online**: Run migrations/bootstrap tables and activate the real pool connection.
    *   If **MySQL is offline**: Swivel instantly to Emulator Mode to log active query templates.
3.  **Router Directs Request:** Express parses incoming URL structures (e.g., `POST /api/users`) and forwards payloads to Controllers.
4.  **Controller Processes Payload:** Performs validation checks and passes parameters to specialized entity model functions.
5.  **Model Executes SQL Statement:** Performs queries against `db.query()`.
6.  **Structured JSON Rendered:** A uniform API response payload is returned with the appropriate success/failure statuses.

---

## 11. Frontend Documentation
The frontend resides in the `/src` folder, operating as a high-density, modular React SPA.
*   **State Management:** Local React state, custom callbacks, and structured interface imports defined in `/src/types.ts`.
*   **UI Components:** Modular JSX/TSX interfaces styled with Tailwind CSS utility classes and fluid custom animations using `motion` framework hooks.
*   **API Client Wrapper:** Coordinates mock and real fetch operations to match endpoint specifications for user accounts, transaction lists, budgets, and milestones.

---

## 12. Backend Documentation
The backend leverages Express inside a self-contained environment path (`/backend`).
*   **Design Choice:** Express v4.19 middleware with CJS module syntax (`require`).
*   **Express Middleware Stack:**
    *   `express.json()`: Formulates standard native body payload structures.
    *   `Access-Control-Allow-Origin (*)` etc.: Custom CORS pre-flight negotiation simulator.
    *   `Global Error Controller`: Wraps unhandled runtime execution faults gracefully to prevent sudden service crashes.

---

## 13. REST API Documentation

The REST API exposes clean, predictable endpoint categories. Every collection supports deep query parameter isolation.

### User Management Enpoints
*   `GET /api/users` - Retrieves user rosters.
*   `GET /api/users/:id` - Locates a single user.
*   `POST /api/users` - Creates a user (Requires `name`, `email` in body).
*   `PUT /api/users/:id` - Modifies target values.
*   `DELETE /api/users/:id` - Disposes profile.

### Transactions API
*   `GET /api/transactions?ownerId=:userId` - Fetches isolated category items.
*   `POST /api/transactions` - Inserts financial items.
*   `PUT /api/transactions/:id` - Overwrites fields.
*   `DELETE /api/transactions/:id` - Erases records.

### Budget Targets API
*   `GET /api/budgets?ownerId=:userId` - Active limits list.
*   `POST /api/budgets` - Establishes category-month cap.
*   `PUT /api/budgets/:id` - Adjusts monthly allocation limits.
*   `DELETE /api/budgets/:id` - Deletes the cap.

### Goals Milestones API
*   `GET /api/goals?ownerId=:userId` - Savings milestones.
*   `POST /api/goals` - Tracks standard targeted milestone.
*   `PUT /api/goals/:id` - Adjusts targeted sums/saves.
*   `DELETE /api/goals/:id` - Removes the targeted path.

---

## 14. Database Integration
Task 5 mandates replacing volatile memory stores with MySQL database queries. Finaura achieves this using a modular, centralized configuration:
*   The DB adapter is encapsulated within `/backend/config/db.js`.
*   We utilize `mysql2/promise` to implement native asynchronous `await` calls.
*   SQL commands have been parameterized using question mark `?` placeholders. This decouples user input values from the raw execution path, securing our application against database SQL parameter attacks.

---

## 15. Database Schema
Finaura features a relational star-like schema where Transactions, Budgets, and Goals are linked to Users.

```
       ┌───────────────────┐
       │       users       │
       ├───────────────────┤
       │ id (PK, Int, AI)  │◀──────┐
       │ name (VarChar)    │       │
       │ email (VarChar, U)│       │
       │ role (VarChar)    │       │
       │ age (Int)         │       │
       │ createdAt (TS)    │       │
       └───────────────────┘       │
                 │                 │
      ┌──────────┴─────────┬───────┴──────────┐
      │                    │                  │
      ▼ (ownerId -> id)    ▼ (ownerId -> id)   ▼ (ownerId -> id)
┌──────────────┐     ┌──────────────┐    ┌──────────────┐
│ transactions │     │   budgets    │    │    goals     │
├──────────────┤     ├──────────────┤    ├──────────────┤
│ id (PK, VC)  │     │ id (PK, VC)  │    │ id (PK, VC)  │
│ title (VC)   │     │ category (VC)│    │ name (VC)    │
│ amount (Dec) │     │ limitAmt (De)│    │ targetAmt(De)│
│ type (Enum)  │     │ monthYear(VC)│    │ savedAmt (De)│
│ category (VC)│     │ ownerId (VC) │    │ targetDt(Dat)│
│ date (Date)  │     │ createdAt(TS)│    │ ownerId (VC) │
│ ownerId (VC) │     │ updatedAt(TS)│    │ createdAt(TS)│
│ createdAt(TS)│     └──────────────┘    │ updatedAt(TS)│
│ updatedAt(TS)│                         └──────────────┘
└──────────────┘
```

---

## 16. Database Tables

### 1. `users` Table
Stores unique system users, administrators, and interns.
```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  role VARCHAR(100) DEFAULT 'User',
  age INT DEFAULT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

### 2. `transactions` Table
Stores financial parameters linked to users.
```sql
CREATE TABLE IF NOT EXISTS transactions (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(250) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  category VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  ownerId VARCHAR(50) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

### 3. `budgets` Table
Holds category budget constraints for users.
```sql
CREATE TABLE IF NOT EXISTS budgets (
  id VARCHAR(50) PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  limitAmount DECIMAL(10,2) NOT NULL,
  monthYear VARCHAR(20) NOT NULL,
  ownerId VARCHAR(50) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

### 4. `goals` Table
Tracks active savings milestones.
```sql
CREATE TABLE IF NOT EXISTS goals (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(250) NOT NULL,
  targetAmount DECIMAL(10,2) NOT NULL,
  currentSaved DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  targetDate DATE NOT NULL,
  ownerId VARCHAR(50) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

---

## 17. Technology Stack
*   **Frontend UI Runtime:** React (TypeScript) + Vite Core Build System
*   **UI Animations Engine:** `motion/react` dynamic framework transitions
*   **Styling Architecture:** Utility-first CSS classes via Tailwind CSS
*   **Server Processing Platform:** Node.js + Express JSON REST Router
*   **DBMS Integration Driver:** Relational MySQL Server with `mysql2` Promise Driver
*   **Client Routing Module & Iconography:** Lucide-react components

---

## 18. Installation Guide

To run Finaura locally, follow these steps to install backend dependencies and start the servers:

### Step 1: Install Dependencies
Navigate to the `/backend` folder to install native Node modules:
```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables
Create a file named `.env` in your root or `/backend` folder. Match the options from `.env.example`:
```env
PORT=5001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_secure_password
DB_NAME=finaura
```

### Step 3: Run the API Server
Start the Express server in development mode using the localized watcher script:
```bash
# Inside /backend directory
npm run dev
```

---

## 19. Project Folder Structure
A robust modular directory architecture:
```
├── backend/
│   ├── config/              # Centralized MySQL Connector config
│   │   └── db.js
│   ├── controllers/         # Decoupled Request controllers
│   │   ├── userController.js
│   │   ├── transactionController.js
│   │   ├── budgetController.js
│   │   └── goalController.js
│   ├── models/              # Relational SQL Queries
│   │   ├── userModel.js
│   │   ├── transactionModel.js
│   │   ├── budgetModel.js
│   │   └── goalModel.js
│   ├── routes/              # Express API Routes maps
│   │   ├── userRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── budgetRoutes.js
│   │   └── goalRoutes.js
│   ├── package.json
│   └── server.js            # Entry Point file
├── src/                     # React Client Source code
│   ├── components/
│   ├── App.tsx
│   ├── types.ts
│   └── index.css
├── index.html
├── package.json
└── .env.example
```

---

## 20. Testing and Validation
*   **TypeScript & Linter Tests:** Run `npm run lint` inside the main folder to ensure perfect type compliance with zero static compilation issues.
*   **Decoupled REST API Testing:** Ensure clean HTTP methods by making GET, POST, PUT, and DELETE calls.
*   **Crash Resiliency Testing:** Verify that halting the local MySQL server does not crash the server on start. Instead, verify that the system automatically shifts to the Emulator Sandbox and prints detailed query outputs to the terminal:
    ```
    🖥️ [SQL Emulator Query Live-Log]:
       🔸 Query:  SELECT * FROM users WHERE email = ?
       🔸 Values: ['mahalakshmi@example.com']
    ```

---

## 21. Future Enhancements
*   **OAuth2 Protocol Integrations:** Add secure social login workflows (e.g., Google or GitHub credentials).
*   **AI Smart Budget Advisor:** Incorporative predictive spending analysis models using server-side Gemini API prompts.
*   **Push Notification Events:** Add visual alerts when spending within a category approaches its target budget cap.

---

## 22. Conclusion
Finaura successfully completes the foundational objectives of Task 4 and Task 5 by providing a clean, enterprise-ready, relational REST API. The introduction of dynamic SQL parameterization, modular route separation, and the resilient emulator fallback layer successfully implements stable CRUD logic for Users, Transactions, Budgets, and Milestones.

---
---

# Technical Documentation

---

## 1. Technology Stack
The technical implementation follows a decoupled, three-tier enterprise configuration:
*   **Presentation Layer:** React (TSX) client with rich inline components.
*   **Persistence & Application Logic Layer:** Express.js + MySQL pool query dispatcher.
*   **Infrastructure Hosting:** Google Cloud Run engine.

---

## 2. Frontend Technologies
*   **TypeScript (v5.0+):** Enforces static type configurations across variables and endpoints.
*   **Vite Native Bundler:** Bundles resources quickly with Hot Module loading disabled for agent stability.
*   **Tailwind CSS:** Applies responsive, light-mode custom color pairings, eliminating the need for bulky external CSS dependencies.
*   **Lucide React Components:** Provides clean SVG illustrations system-wide.

---

## 3. Backend Technologies
*   **Node.js Runtime (v18+ / v20+):** Powering asynchronous backend processes.
*   **Express REST Library:** Coordinates HTTP mapping, mounting URL endpoints, and parsing JSON payloads.
*   **Dotenv Dependency:** Reads host credentials and configurations securely from local files.

---

## 4. Database Technologies
*   **MySQL Server (v8.0+):** A fast, relational, ACID-compliant ledger engine configured to prevent transaction errors.
*   **mysql2/promise Framework:** Eliminates standard nested database execution code by returning promises that we can cleanly resolve using `await`.

---

## 5. API Structure
Finaura mounts predictable, modular API paths using standard Express routers. Below is a structured representation of the mounted endpoints:

```
                  ┌──────────────────────────────────────────────┐
                  │              Finaura REST API                │
                  └──────────────────────┬───────────────────────┘
                                         │
        ┌──────────────────┬─────────────┴──────┬──────────────────┐
        ▼                  ▼                    ▼                  ▼
   /api/users      /api/transactions       /api/budgets       /api/goals
  ┌──────────┐    ┌─────────────────┐     ┌──────────┐       ┌──────────┐
  │  GET /   │    │     GET /       │     │  GET /   │       │  GET /   │
  │  POST /  │    │     POST /      │     │  POST /  │       │  POST /  │
  │  GET /:id│    │     GET /:id    │     │  GET /:id│       │  GET /:id│
  │  PUT /:id│    │     PUT /:id    │     │  PUT /:id│       │  PUT /:id│
  │  DEL /:id│    │     DEL /:id    │     │  DEL /:id│       │  DEL /:id│
  └──────────┘    └─────────────────┘     └──────────┘       └──────────┘
```

---

## 6. Database Integration Overview
Database operations are designed around standard MySQL syntax. The framework checks connection parameters dynamically on boot. When a query is initiated, Finaura extracts a connection client from our pool, executes the query, and releases the connection back to the pool. When real MySQL parameters are not provided, our high-fidelity Javascript query parser emulates standard behaviors perfectly:

```js
const result = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
```

This design keeps our models stable and ensures our API endpoints work under any server environment.

---

## 7. Data Flow Architecture
The diagram below illustrates the complete lifecycle of a client HTTP call as it travels through our application architecture:

```
[ Client UI Web Action ] 
         │ (POST/PUT/DELETE Request Payload)
         ▼
[ Express Router Layer ] ────► Matches Path (e.g. /api/users)
         │
         ▼
[ Controller Logic Handler ] ───► Evaluates data and handles errors
         │
         ▼
[ Model Data Mapper ] ───► Prepares Parameterized SQL queries
         │
         ▼
[ Database Pool Client ] ───► Executes raw query in MySQL (and manages fallback states)
         │
         ▼
[ JSON Output returned ] ───► Renders JSON structure to IFrame client
```

---

## 8. Development Environment
*   **Operating Systems:** Linux, Mac, or Windows Server systems.
*   **API Testing Framework:** Command Line Curl statements.
*   **Local Port Constraints:** Port `3000` is dedicated to the React Client. Backend APIs run concurrently on Port `5001`.

---

## 9. Tools and Libraries
*   `express (v4.19.2)`: Lightweight route handling.
*   `mysql2 (v3.11.0)`: Database pooling and Promise support.
*   `dotenv (v16.4.5)`: Secure, system-wide environment configuration.
*   `tsx (v4.x)`: Executes TypeScript in node during development.
*   `esbuild (v0.21.x)`: Bundles Javascript backend files quickly.

---

## 10. Project Setup
Setting up the environment is designed to be as simple as possible.

1.  **Clone the Repository:** Locate the folder structures.
2.  **Declare local variables in `.env`:**
    ```env
    DB_HOST=127.0.0.1
    DB_USER=root
    DB_PASSWORD=fixaura@2812
    DB_NAME=finaura
    DB_PORT=3306
    ```
3.  **Boot your local MySQL service:** Build target databases to match the configured `DB_NAME`.

---

## 11. Running the Application

To launch both backend and frontend systems under parallel isolation:

### Tab A: Start the Express REST API
```bash
cd backend
npm run dev
```
Upon a successful boot, the system prints our server status diagnostic lines:
```
====================================================
🔌 Initializing Database Connection for Task 5...
📡 Config: mysql://root:****@localhost:3306/finaura
✅ Fully Connected to MySQL Database successfully!
⚙️ Verified or created system tables in MySQL database.
====================================================
🚀 REST API Server is running on: http://localhost:5001
====================================================
```

### Tab B: Start the React Frontend App
In the root directory, install frontend packages and start the Vite development server:
```bash
npm install
npm run dev
```

---

## 12. Deployment Overview
*   **Runtime Container:** Docker Container running on Google Cloud Run.
*   **Port Forwarding Constraints:** Port `3000` acts as our external proxy gateway. All microservices are configured to resolve to this single entry node.
*   **Database Cloud Hosting:** Cloud SQL instance running MySQL. It connects directly via service tunnels configured in our environment variables.
