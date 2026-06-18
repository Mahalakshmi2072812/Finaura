// backend/models/transactionModel.js

const db = require('../config/db');

/**
 * Retrieves all transactions, optionally filtering by ownerId.
 * @param {string} [ownerId] - Filter by owner ID
 * @returns {Promise<Array>} List of transaction objects
 */
const getAll = async (ownerId) => {
  if (ownerId) {
    const sql = 'SELECT * FROM transactions WHERE ownerId = ? ORDER BY date DESC, id DESC';
    return await db.query(sql, [ownerId]);
  }
  const sql = 'SELECT * FROM transactions ORDER BY date DESC, id DESC';
  return await db.query(sql);
};

/**
 * Retrieves a single transaction record by ID.
 * @param {string} id - Transaction ID
 * @returns {Promise<Object|null>} The transaction object or null
 */
const getById = async (id) => {
  const sql = 'SELECT * FROM transactions WHERE id = ?';
  const rows = await db.query(sql, [id]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Creates and registers a new transaction.
 * @param {Object} txData - fields representing the transaction to add
 * @returns {Promise<Object>} Newly created transaction
 */
const create = async (txData) => {
  // Generate a clean alphanumeric unique tracking ID
  const newTxId = 'tx-' + Math.floor(1000 + Math.random() * 9000);
  const sql = 'INSERT INTO transactions (id, title, amount, type, category, date, ownerId) VALUES (?, ?, ?, ?, ?, ?, ?)';
  const params = [
    newTxId,
    txData.title,
    Number(txData.amount) || 0,
    txData.type === 'income' ? 'income' : 'expense',
    txData.category || 'Other',
    txData.date || new Date().toISOString().split('T')[0],
    String(txData.ownerId)
  ];

  await db.query(sql, params);
  return await getById(newTxId);
};

/**
 * Updates a transaction record in MySQL.
 * @param {string} id - Transaction ID
 * @param {Object} updatedValues - Properties to update
 * @returns {Promise<Object|null>} Updated transaction or null
 */
const update = async (id, updatedValues) => {
  const keys = Object.keys(updatedValues);
  if (keys.length === 0) {
    return await getById(id);
  }

  const setClause = keys.map(k => `${k} = ?`).join(', ');
  const sql = `UPDATE transactions SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`;
  const params = [...Object.values(updatedValues), id];

  const result = await db.query(sql, params);
  if (result.affectedRows === 0) return null;

  return await getById(id);
};

/**
 * Deletes a transaction from MySQL.
 * @param {string} id - Transaction ID to delete
 * @returns {Promise<boolean>} True if deleted, false if not found
 */
const remove = async (id) => {
  const sql = 'DELETE FROM transactions WHERE id = ?';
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
