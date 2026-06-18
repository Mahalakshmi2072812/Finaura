// backend/models/budgetModel.js

const db = require('../config/db');

/**
 * Retrieves all budget categories, optionally filtered by ownerId.
 * @param {string} [ownerId] - Filter by owner ID
 * @returns {Promise<Array>} List of budget limits
 */
const getAll = async (ownerId) => {
  if (ownerId) {
    const sql = 'SELECT * FROM budgets WHERE ownerId = ? ORDER BY category ASC';
    return await db.query(sql, [ownerId]);
  }
  const sql = 'SELECT * FROM budgets ORDER BY category ASC';
  return await db.query(sql);
};

/**
 * Retrieves a single budget configuration from MySQL by ID.
 * @param {string} id - Unique Budget ID
 * @returns {Promise<Object|null>} The budget item or null
 */
const getById = async (id) => {
  const sql = 'SELECT * FROM budgets WHERE id = ?';
  const rows = await db.query(sql, [id]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Registers a new budget limit configuration in MySQL.
 * @param {Object} budgetData - parameters of the budget
 * @returns {Promise<Object>} The freshly generated budget structure
 */
const create = async (budgetData) => {
  const newBdgId = 'bdg-' + Math.floor(1000 + Math.random() * 9000);
  const sql = 'INSERT INTO budgets (id, category, limitAmount, monthYear, ownerId) VALUES (?, ?, ?, ?, ?)';
  const params = [
    newBdgId,
    budgetData.category || "General",
    Number(budgetData.limitAmount) || 0,
    budgetData.monthYear || new Date().toISOString().slice(0, 7), // "YYYY-MM"
    String(budgetData.ownerId)
  ];

  await db.query(sql, params);
  return await getById(newBdgId);
};

/**
 * Modifies an existing budget limits record in MySQL.
 * @param {string} id - Target budget's ID
 * @param {Object} updatedValues - Map of overrides
 * @returns {Promise<Object|null>} The modified budget profile, or null
 */
const update = async (id, updatedValues) => {
  const keys = Object.keys(updatedValues);
  if (keys.length === 0) {
    return await getById(id);
  }

  const setClause = keys.map(k => `${k} = ?`).join(', ');
  const sql = `UPDATE budgets SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`;
  const params = [...Object.values(updatedValues), id];

  const result = await db.query(sql, params);
  if (result.affectedRows === 0) return null;

  return await getById(id);
};

/**
 * Deletes budget limit config profile from MySQL.
 * @param {string} id - Budget ID
 * @returns {Promise<boolean>} True if deleted, of false if not found
 */
const remove = async (id) => {
  const sql = 'DELETE FROM budgets WHERE id = ?';
  const result = await db.query(sql, [id]);
  return result.affectedRows > 0;
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
