// backend/routes/budgetRoutes.js

const express = require('express');
const router = express.Router();
const {
  getBudgets,
  getBudgetById,
  createBudget,
  updateBudget,
  deleteBudget
} = require('../controllers/budgetController');

// Route mapping for GET all budgets and POST to establish a category budget limit
router.route('/')
  .get(getBudgets)
  .post(createBudget);

// Route mapping for operations on a specific budget target by ID
router.route('/:id')
  .get(getBudgetById)
  .put(updateBudget)
  .delete(deleteBudget);

module.exports = router;
