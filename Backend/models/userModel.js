// backend/models/userModel.js

const db = require('../config/db');

/**
 * Retrieves all user rows from the database.
 * @returns {Promise<Array>} List of user objects
 */
const getAll = async () => {
  const sql = 'SELECT * FROM users ORDER BY id ASC';
  return await db.query(sql);
};

/**
 * Retrieves a single user row by its Auto-Increment ID.
 * @param {number} id - User ID
 * @returns {Promise<Object|null>} The user object or null if not found
 */
const getById = async (id) => {
  const sql = 'SELECT * FROM users WHERE id = ?';
  const rows = await db.query(sql, [id]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Retrieves a user row by email (essential for unique conflict checking).
 * @param {string} email - Email address
 * @returns {Promise<Object|null>} The user object or null
 */
const getByEmail = async (email) => {
  const sql = 'SELECT * FROM users WHERE email = ?';
  const rows = await db.query(sql, [email]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Retrieves a user row by Firebase UID.
 * @param {string} uid - Firebase UID
 * @returns {Promise<Object|null>} The user object or null
 */
const getByFirebaseUid = async (uid) => {
  const sql = 'SELECT * FROM users WHERE firebase_uid = ?';
  const rows = await db.query(sql, [uid]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Inserts a new user row into the database.
 * @param {Object} userData - Fields of the user (name, email, role, age, firebase_uid, provider)
 * @returns {Promise<Object>} The completed user object retrieve after insert
 */
const create = async (userData) => {
  const sql = 'INSERT INTO users (name, email, role, age, firebase_uid, provider) VALUES (?, ?, ?, ?, ?, ?)';
  const params = [
    userData.name,
    userData.email,
    userData.role || 'User',
    userData.age !== undefined ? Number(userData.age) : null,
    userData.firebase_uid || null,
    userData.provider || null
  ];

  const result = await db.query(sql, params);
  const insertId = result.insertId;

  // Fetch and return the newly inserted user row
  return await getById(insertId);
};

/**
 * Updates properties of a user using flexible parameter bindings.
 * @param {number} id - Target ID of the user row
 * @param {Object} updatedData - Map of parameter changes
 * @returns {Promise<Object|null>} The successfully updated user row, or null
 */
const update = async (id, updatedData) => {
  const keys = Object.keys(updatedData);
  if (keys.length === 0) {
    return await getById(id);
  }

  // Build the SET SQL string and parameters query safely
  const setString = keys.map((key) => `${key} = ?`).join(', ');
  const sql = `UPDATE users SET ${setString} WHERE id = ?`;
  const params = [...Object.values(updatedData), id];

  const result = await db.query(sql, params);
  
  if (result.affectedRows === 0) {
    return null;
  }

  return await getById(id);
};

/**
 * Deletes a user row by ID.
 * @param {number} id - User ID targeting deletion
 * @returns {Promise<boolean>} True if deleted, false if user did not exist
 */
const remove = async (id) => {
  const sql = 'DELETE FROM users WHERE id = ?';
  const result = await db.query(sql, [id]);
  return result.affectedRows > 0;
};

module.exports = {
  getAll,
  getById,
  getByEmail,
  getByFirebaseUid,
  create,
  update,
  remove
};
