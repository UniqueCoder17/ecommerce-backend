const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../middleware/ApiError');

// @desc    Create a new user
// @route   POST /users
const createUser = asyncHandler(async (req, res) => {
  const { name, email, phoneNumber, role } = req.body;

  if (!name || !email) {
    throw new ApiError(400, 'Name and email are required');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, 'A user with this email already exists');
  }

  const user = await User.create({ name, email, phoneNumber, role });

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: user,
  });
});

// @desc    Get all users
// @route   GET /users
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

const getUserProfile = asyncHandler(async (req, res) => {
  const { email } = req.params;

  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

module.exports = { createUser, getUsers ,getUserProfile};
