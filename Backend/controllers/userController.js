// backend/controllers/userController.js

const User = require('../models/userModel');

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Public
 */
const getUsers = async (req, res) => {
  try {
    const { email } = req.query;
    if (email) {
      const user = await User.getByEmail(email);
      return res.status(200).json({
        success: true,
        count: user ? 1 : 0,
        data: user ? [user] : []
      });
    }

    const users = await User.getAll();
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Could not retrieve users.",
      error: error.message
    });
  }
};

/**
 * @desc    Get a single user by ID
 * @route   GET /api/users/:id
 * @access  Public
 */
const getUserById = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    // Validate that the ID parameter is a clean positive integer
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID format. User ID must be a positive integer."
      });
    }

    const user = await User.getById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with ID ${userId} was not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Accessing user details failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Create a new user
 * @route   POST /api/users
 * @access  Public
 */
const createUser = async (req, res) => {
  try {
    const { name, email, role, age, firebase_uid, provider } = req.body;

    // Simple validation for required fields
    if (!name || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid client name. The 'name' field is required."
      });
    }

    if (!email || email.trim() === "" || !email.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address. The 'email' field is required."
      });
    }

    // Check if email already exists in database registry using SQL SELECT
    const emailExists = await User.getByEmail(email);
    if (emailExists) {
      // Clean sync behavior: update existing user's firebase_uid and provider, maintaining database integrity!
      const updatedFields = {};
      if (firebase_uid && firebase_uid !== emailExists.firebase_uid) updatedFields.firebase_uid = firebase_uid;
      if (provider && provider !== emailExists.provider) updatedFields.provider = provider;

      let syncedUser = emailExists;
      if (Object.keys(updatedFields).length > 0) {
        syncedUser = await User.update(emailExists.id, updatedFields);
      }

      return res.status(200).json({
        success: true,
        message: "User was already registered. Synced profile metadata successfully!",
        data: syncedUser
      });
    }

    const newUser = await User.create({ name, email, role, age, firebase_uid, provider });

    res.status(201).json({
      success: true,
      message: "User was registered successfully in the SQL database!",
      data: newUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Registration failed.",
      error: error.message
    });
  }
};

/**
 * @desc    Update a user's details
 * @route   PUT /api/users/:id
 * @access  Public
 */
const updateUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    const { name, email, role, age } = req.body;

    // Validate ID format
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID format. User ID must be a positive integer."
      });
    }

    // Validate if user exists
    const existingUser = await User.getById(userId);
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: `Update aborted. User with ID ${userId} does not exist.`
      });
    }

    // Validate updated email format if provided
    if (email !== undefined && (!email.trim() || !email.includes("@"))) {
      return res.status(400).json({
        success: false,
        message: "Supplied email is invalid. Please double-check characters."
      });
    }

    // Ensure we don't duplicate another user's email address
    if (email !== undefined && email.toLowerCase() !== existingUser.email.toLowerCase()) {
      const emailDup = await User.getByEmail(email);
      if (emailDup && emailDup.id !== userId) {
        return res.status(400).json({
          success: false,
          message: `Update blocked. The email '${email}' is already in use by another user profile.`
        });
      }
    }

    // Construct the updated values
    const updatedValues = {};
    if (name !== undefined) updatedValues.name = name;
    if (email !== undefined) updatedValues.email = email;
    if (role !== undefined) updatedValues.role = role;
    if (age !== undefined) updatedValues.age = age;

    const updatedUser = await User.update(userId, updatedValues);

    res.status(200).json({
      success: true,
      message: `User profile with ID ${userId} has been successfully updated in SQL!`,
      data: updatedUser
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
 * @desc    Delete a user
 * @route   DELETE /api/users/:id
 * @access  Public
 */
const deleteUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    // Validate ID format
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID format. User ID must be a positive integer."
      });
    }

    const wasRemoved = await User.remove(userId);

    if (!wasRemoved) {
      return res.status(404).json({
        success: false,
        message: `Deletion failed. User with ID ${userId} cannot be found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `User with ID ${userId} has been permanently deleted from the SQL database.`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Database Error: Could not delete user profile.",
      error: error.message
    });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
