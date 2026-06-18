// backend/routes/transactionRoutes.js

const express = require('express');
const router = express.Router();
const {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');

// Route mapping for GET all transactions (filtered/not) and POST to register a transaction
router.route('/')
  .get(getTransactions)
  .post(createTransaction);

// Route mapping for operations on a specific transaction by ID
router.route('/:id')
  .get(getTransactionById)
  .put(updateTransaction)
  .delete(deleteTransaction);

module.exports = router;
