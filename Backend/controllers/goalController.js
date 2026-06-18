// backend/controllers/goalController.js

const Goal = require('../models/goalModel');

/**
 * @desc    Get all savings goals (with optional ?ownerId=... filter)
 * @route   GET /api/goals
 * @access  Public
 */
const getGoals = async (req, res) => {
  try {
    const { ownerId } = req.query;
    const goalsList = await Goal.getAll(ownerId);
    
    res.status(200).json({
      success: true,
      count: goalsList.length,
      data: goalsList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Could not fetch goals.",
      error: error.message
    });
  }
};

/**
 * @desc    Get savings goal details by ID
 * @route   GET /api/goals/:id
 * @access  Public
 */
const getGoalById = async (req, res) => {
  try {
    const goalId = req.params.id;
    const goalItem = await Goal.getById(goalId);

    if (!goalItem) {
      return res.status(404).json({
        success: false,
        message: `Savings goal ledger with ID '${goalId}' is not registered.`
      });
    }

    res.status(200).json({
      success: true,
      data: goalItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Accessing savings goal details failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Establish a new savings target goal
 * @route   POST /api/goals
 * @access  Public
 */
const createGoal = async (req, res) => {
  try {
    const { name, targetAmount, currentSaved, targetDate, ownerId } = req.body;

    // Parameter validity checks
    if (!name || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Missing parameter details. The 'name' of the savings goal is required."
      });
    }

    if (targetAmount === undefined || isNaN(Number(targetAmount)) || Number(targetAmount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid input. The 'targetAmount' parameter must be a positive number greater than zero."
      });
    }

    if (currentSaved !== undefined && (isNaN(Number(currentSaved)) || Number(currentSaved) < 0)) {
      return res.status(400).json({
        success: false,
        message: "Invalid format. The 'currentSaved' parameter must be a non-negative number."
      });
    }

    if (!ownerId) {
      return res.status(400).json({
        success: false,
        message: "Ownership correlation tag required. Please provide the 'ownerId' parameter."
      });
    }

    const newGoal = await Goal.create({
      name,
      targetAmount,
      currentSaved,
      targetDate,
      ownerId
    });

    res.status(201).json({
      success: true,
      message: "Savings target milestone tracked successfully in SQL!",
      data: newGoal
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Creating goal configuration failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Configure/Update specifications of a savings goal path
 * @route   PUT /api/goals/:id
 * @access  Public
 */
const updateGoal = async (req, res) => {
  try {
    const goalId = req.params.id;
    const { name, targetAmount, currentSaved, targetDate } = req.body;

    const existingGoal = await Goal.getById(goalId);
    if (!existingGoal) {
      return res.status(404).json({
        success: false,
        message: `Update aborted. Could not locate goals timeline record with ID '${goalId}'.`
      });
    }

    // Amount structures checks
    if (targetAmount !== undefined && (isNaN(Number(targetAmount)) || Number(targetAmount) <= 0)) {
      return res.status(400).json({
        success: false,
        message: "Target error: 'targetAmount' must be a positive number greater than zero."
      });
    }

    if (currentSaved !== undefined && (isNaN(Number(currentSaved)) || Number(currentSaved) < 0)) {
      return res.status(400).json({
        success: false,
        message: "Progress format error: 'currentSaved' must be a positive value or zero."
      });
    }

    const updatedData = {};
    if (name !== undefined) updatedData.name = name;
    if (targetAmount !== undefined) updatedData.targetAmount = targetAmount;
    if (currentSaved !== undefined) updatedData.currentSaved = currentSaved;
    if (targetDate !== undefined) updatedData.targetDate = targetDate;

    const updatedGoal = await Goal.update(goalId, updatedData);

    res.status(200).json({
      success: true,
      message: `Goal tracking specifications for ID '${goalId}' have been successfully modified in SQL!`,
      data: updatedGoal
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Progress parameter adjustment failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Remove/Delete a savings goal record
 * @route   DELETE /api/goals/:id
 * @access  Public
 */
const deleteGoal = async (req, res) => {
  try {
    const goalId = req.params.id;
    const wasRemoved = await Goal.remove(goalId);

    if (!wasRemoved) {
      return res.status(404).json({
        success: false,
        message: `Deletion rejected. Could not find target timeline ID '${goalId}'.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Savings tracker with ID '${goalId}' was permanently deleted from database.`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Process of deleting savings target failed.",
      error: error.message
    });
  }
};

module.exports = {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  deleteGoal
};
