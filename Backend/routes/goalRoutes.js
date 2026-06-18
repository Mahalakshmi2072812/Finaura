// backend/routes/goalRoutes.js

const express = require('express');
const router = express.Router();
const {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  deleteGoal
} = require('../controllers/goalController');

// Route mapping for GET all savings goals and POST to declare a new savings target
router.route('/')
  .get(getGoals)
  .post(createGoal);

// Route mapping for operations on a specific savings goal by ID
router.route('/:id')
  .get(getGoalById)
  .put(updateGoal)
  .delete(deleteGoal);

module.exports = router;
