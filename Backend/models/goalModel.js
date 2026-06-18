// backend/models/goalModel.js

const db = require('../config/db');

/**
 * Retrieves all savings goals, optionally filtered by ownerId.
 * @param {string} [ownerId] - Filter by owner ID
 * @returns {Promise<Array>} List of goal objects
 */
const getAll = async (ownerId) => {
  if (ownerId) {
    const sql = 'SELECT * FROM goals WHERE ownerId = ? ORDER BY targetDate ASC';
    return await db.query(sql, [ownerId]);
  }
  const sql = 'SELECT * FROM goals ORDER BY targetDate ASC';
  return await db.query(sql);
};

/**
 * Retrieves a single savings goal item by ID from MySQL.
 * @param {string} id - The goal record identifier
 * @returns {Promise<Object|null>} Goal data or null
 */
const getById = async (id) => {
  const sql = 'SELECT * FROM goals WHERE id = ?';
  const rows = await db.query(sql, [id]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Adds a new savings goal target block to MySQL.
 * @param {Object} goalData - Fields describing key target parameters
 * @returns {Promise<Object>} Newly built goal item
 */
const create = async (goalData) => {
  const newGoalId = 'goal-' + Math.floor(1000 + Math.random() * 9000);
  const sql = 'INSERT INTO goals (id, name, targetAmount, currentSaved, targetDate, ownerId) VALUES (?, ?, ?, ?, ?, ?)';
  const params = [
    newGoalId,
    goalData.name || "Unnamed Goal",
    Number(goalData.targetAmount) || 0,
    Number(goalData.currentSaved) || 0,
    goalData.targetDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Defaults to 90 days from now
    String(goalData.ownerId)
  ];

  await db.query(sql, params);
  return await getById(newGoalId);
};

/**
 * Modifies parameters of a specific goals target entry in MySQL.
 * @param {string} id - Target goal ID
 * @param {Object} updatedValues - Map of overrides
 * @returns {Promise<Object|null>} Modified entity on success, or null
 */
const update = async (id, updatedValues) => {
  const keys = Object.keys(updatedValues);
  if (keys.length === 0) {
    return await getById(id);
  }

  const setClause = keys.map(k => `${k} = ?`).join(', ');
  const sql = `UPDATE goals SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`;
  const params = [...Object.values(updatedValues), id];

  const result = await db.query(sql, params);
  if (result.affectedRows === 0) return null;

  return await getById(id);
};

/**
 * Removes a savings goal config element from MySQL.
 * @param {string} id - Goal selector ID
 * @returns {Promise<boolean>} True if successfully removed, or false
 */
const remove = async (id) => {
  const sql = 'DELETE FROM goals WHERE id = ?';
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
