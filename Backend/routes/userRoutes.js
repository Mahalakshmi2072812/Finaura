// backend/routes/userRoutes.js

const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

// Route mapping for GET all users and POST to create a user
// Mounted under '/api/users' in server.js
router.route('/')
  .get(getUsers)
  .post(createUser);

// Route mapping for operations on a specific user by ID
// Mounted under '/api/users/:id' in server.js
router.route('/:id')
  .get(getUserById)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
