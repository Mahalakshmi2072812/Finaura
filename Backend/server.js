// backend/server.js

const express = require('express');
const { initDb } = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const goalRoutes = require('./routes/goalRoutes');

const app = express();

// Since Port 3000 is utilized by our main Finaura Expense Tracker frontend dev server,
// we will run this REST API on Port 5001 for clean, concurrent local development isolation.
const PORT = process.env.PORT || 5001;

// 1. Built-in Middleware for JSON Parsing
app.use(express.json());

// 2. Logging and CORS simulation (Optional, highly beneficial for debugging/requests)
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  // Basic custom headers for testing from external tools
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// 3. Mount Route Prefixes
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/goals', goalRoutes);

// 4. Welcome route (helpful for verification/landing confirmation)
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Finaura Personal Finance Management REST API!",
    endpoints_available: {
      users_management: {
        get_all: "GET /api/users",
        get_by_id: "GET /api/users/:id",
        create: "POST /api/users",
        update: "PUT /api/users/:id",
        delete: "DELETE /api/users/:id"
      },
      transactions_and_expenses: {
        get_all_or_by_user: "GET /api/transactions[?ownerId=userId]",
        get_by_id: "GET /api/transactions/:id",
        create: "POST /api/transactions",
        update: "PUT /api/transactions/:id",
        delete: "DELETE /api/transactions/:id"
      },
      monthly_budgets: {
        get_all_or_by_user: "GET /api/budgets[?ownerId=userId]",
        get_by_id: "GET /api/budgets/:id",
        create: "POST /api/budgets",
        update: "PUT /api/budgets/:id",
        delete: "DELETE /api/budgets/:id"
      },
      savings_goals: {
        get_all_or_by_user: "GET /api/goals[?ownerId=userId]",
        get_by_id: "GET /api/goals/:id",
        create: "POST /api/goals",
        update: "PUT /api/goals/:id",
        delete: "DELETE /api/goals/:id"
      }
    },
    status: "Healthy"
  });
});

// 5. Catch-all for unhandled routes (404 Error handler page)
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource Not Found: The endpoint '${req.method} ${req.originalUrl}' is not supported by this API.`
  });
});

// 6. Global Error Control Middleware (resilient server recovery)
app.use((err, req, res, next) => {
  console.error("Global Error Caught:", err);
  res.status(err.status || 500).json({
    success: false,
    message: "An internal server error occurred.",
    error: err.message || "Unknown server execution error."
  });
});

// 7. Fire up the Express HTTP server after database initialization
const startServer = async () => {
  await initDb();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🚀 REST API Server is running on: http://localhost:${PORT}`);
    console.log(`📂 Users Prefix:        http://localhost:${PORT}/api/users`);
    console.log(`📂 Transactions Prefix: http://localhost:${PORT}/api/transactions`);
    console.log(`📂 Budgets Prefix:      http://localhost:${PORT}/api/budgets`);
    console.log(`📂 Goals Prefix:        http://localhost:${PORT}/api/goals`);
    console.log(`====================================================`);
  });
};

startServer();
