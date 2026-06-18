// backend/controllers/transactionController.js

const Transaction = require('../models/transactionModel');

/**
 * @desc    Get all transactions (with optional ?ownerId=... filter)
 * @route   GET /api/transactions
 * @access  Public
 */
const getTransactions = async (req, res) => {
  try {
    const { ownerId } = req.query;
    const transactionsList = await Transaction.getAll(ownerId);
    
    res.status(200).json({
      success: true,
      count: transactionsList.length,
      data: transactionsList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Could not retrieve transactions.",
      error: error.message
    });
  }
};

/**
 * @desc    Get a single transaction by its unique ID
 * @route   GET /api/transactions/:id
 * @access  Public
 */
const getTransactionById = async (req, res) => {
  try {
    const txId = req.params.id;
    const transact = await Transaction.getById(txId);

    if (!transact) {
      return res.status(404).json({
        success: false,
        message: `Transaction record with ID '${txId}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: transact
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Accessing transaction failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Record/Create a new transaction
 * @route   POST /api/transactions
 * @access  Public
 */
const createTransaction = async (req, res) => {
  try {
    const { title, amount, type, category, date, ownerId } = req.body;

    // 1. Validation constraints
    if (!title || title.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Missing parameter. The 'title' field is required."
      });
    }

    if (amount === undefined || isNaN(Number(amount)) || Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid input. The 'amount' must be a valid positive number representing currency transaction value."
      });
    }

    if (!type || (type !== 'income' && type !== 'expense')) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction flow. The 'type' must be mapped strictly to either 'income' or 'expense'."
      });
    }

    if (!ownerId) {
      return res.status(400).json({
        success: false,
        message: "Ownership correlation required. Please specify 'ownerId' parameter."
      });
    }

    const newTx = await Transaction.create({
      title,
      amount,
      type,
      category,
      date,
      ownerId
    });

    res.status(201).json({
      success: true,
      message: "Financial transaction registered successfully in SQL!",
      data: newTx
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Registration of transaction record failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Modify transaction parameters
 * @route   PUT /api/transactions/:id
 * @access  Public
 */
const updateTransaction = async (req, res) => {
  try {
    const txId = req.params.id;
    const { title, amount, type, category, date } = req.body;

    const existingTx = await Transaction.getById(txId);
    if (!existingTx) {
      return res.status(404).json({
        success: false,
        message: `Update disallowed. Transaction registry does not contain ID '${txId}'.`
      });
    }

    // Amount range checks if supplied
    if (amount !== undefined && (isNaN(Number(amount)) || Number(amount) < 0)) {
      return res.status(400).json({
        success: false,
        message: "Numeric validation error: 'amount' must be a positive scale value."
      });
    }

    // Type checking if supplied
    if (type !== undefined && type !== 'income' && type !== 'expense') {
      return res.status(400).json({
        success: false,
        message: "Parameter conflict. 'type' must represent either 'income' or 'expense' value."
      });
    }

    const updatedFields = {};
    if (title !== undefined) updatedFields.title = title;
    if (amount !== undefined) updatedFields.amount = amount;
    if (type !== undefined) updatedFields.type = type;
    if (category !== undefined) updatedFields.category = category;
    if (date !== undefined) updatedFields.date = date;

    const updatedTx = await Transaction.update(txId, updatedFields);

    res.status(200).json({
      success: true,
      message: `Transaction record ${txId} has been updated successfully in SQL!`,
      data: updatedTx
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Update transaction failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Remove/Delete a transaction
 * @route   DELETE /api/transactions/:id
 * @access  Public
 */
const deleteTransaction = async (req, res) => {
  try {
    const txId = req.params.id;
    const wasRemoved = await Transaction.remove(txId);

    if (!wasRemoved) {
      return res.status(404).json({
        success: false,
        message: `Deletion rejected. Could not find transaction ID '${txId}'.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Transaction record '${txId}' has been permanently discarded from database.`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Deletion process failed.",
      error: error.message
    });
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction
};
