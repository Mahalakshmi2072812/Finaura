// backend/controllers/budgetController.js

const Budget = require('../models/budgetModel');

/**
 * @desc    Get all budgets (with optional ?ownerId=... filter)
 * @route   GET /api/budgets
 * @access  Public
 */
const getBudgets = async (req, res) => {
  try {
    const { ownerId } = req.query;
    const budgetsList = await Budget.getAll(ownerId);
    
    res.status(200).json({
      success: true,
      count: budgetsList.length,
      data: budgetsList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Could not retrieve budgeting records.",
      error: error.message
    });
  }
};

/**
 * @desc    Get budget details by ID
 * @route   GET /api/budgets/:id
 * @access  Public
 */
const getBudgetById = async (req, res) => {
  try {
    const bId = req.params.id;
    const budgetItem = await Budget.getById(bId);

    if (!budgetItem) {
      return res.status(404).json({
        success: false,
        message: `Budget ledger record with ID '${bId}' is missing.`
      });
    }

    res.status(200).json({
      success: true,
      data: budgetItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Accessing budget failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Establish a category budget
 * @route   POST /api/budgets
 * @access  Public
 */
const createBudget = async (req, res) => {
  try {
    const { category, limitAmount, monthYear, ownerId } = req.body;

    // Validation
    if (!category || category.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Missing parameter details. The 'category' field is required."
      });
    }

    if (limitAmount === undefined || isNaN(Number(limitAmount)) || Number(limitAmount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid input format. The 'limitAmount' must be a valid positive number representing maximum monthly allowance."
      });
    }

    if (!ownerId) {
      return res.status(400).json({
        success: false,
        message: "Identification tag required. Please provide the 'ownerId' parameter."
      });
    }

    // Check if a budget limit already exists for this user in this exact category and month
    const targetMonthYear = monthYear || new Date().toISOString().slice(0, 7);
    const existingBudgets = await Budget.getAll(ownerId);
    const hasDuplicate = existingBudgets.some(
      (b) => b.category.toLowerCase() === category.toLowerCase() && b.monthYear === targetMonthYear
    );
    if (hasDuplicate) {
      return res.status(400).json({
        success: false,
        message: `Conflict: A budget cap is already defined for category '${category}' during month '${targetMonthYear}'. Consider performing a PUT request instead.`
      });
    }

    const newBdg = await Budget.create({
      category,
      limitAmount,
      monthYear: targetMonthYear,
      ownerId
    });

    res.status(201).json({
      success: true,
      message: "Monthly category limit successfully registered in SQL!",
      data: newBdg
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Creating budget failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Overwrite dynamic properties of a budget
 * @route   PUT /api/budgets/:id
 * @access  Public
 */
const updateBudget = async (req, res) => {
  try {
    const bId = req.params.id;
    const { category, limitAmount, monthYear } = req.body;

    const existingBudget = await Budget.getById(bId);
    if (!existingBudget) {
      return res.status(404).json({
        success: false,
        message: `Update aborted. Budget registry does not contain record '${bId}'.`
      });
    }

    // Capacity range checking if supplied
    if (limitAmount !== undefined && (isNaN(Number(limitAmount)) || Number(limitAmount) < 0)) {
      return res.status(400).json({
        success: false,
        message: "Limit error: 'limitAmount' must be a positive scale value."
      });
    }

    const updatedData = {};
    if (category !== undefined) updatedData.category = category;
    if (limitAmount !== undefined) updatedData.limitAmount = limitAmount;
    if (monthYear !== undefined) updatedData.monthYear = monthYear;

    const updatedBudget = await Budget.update(bId, updatedData);

    res.status(200).json({
      success: true,
      message: `Budget ledger profile '${bId}' updated successfully in SQL!`,
      data: updatedBudget
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Updating budget failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Scrub item budget out of cache
 * @route   DELETE /api/budgets/:id
 * @access  Public
 */
const deleteBudget = async (req, res) => {
  try {
    const bId = req.params.id;
    const wasRemoved = await Budget.remove(bId);

    if (!wasRemoved) {
      return res.status(404).json({
        success: false,
        message: `Deletion rejected. Budget with ID '${bId}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Category cap with ID '${bId}' has been completely deleted from SQL database.`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Budget deletion failed.",
      error: error.message
    });
  }
};

module.exports = {
  getBudgets,
  getBudgetById,
  createBudget,
  updateBudget,
  deleteBudget
};
