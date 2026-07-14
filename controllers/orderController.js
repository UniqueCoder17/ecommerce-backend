const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../middleware/ApiError');

// @desc    Create a new order
// @route   POST /orders
const createOrder = asyncHandler(async (req, res) => {
  const { productId, userId, userInfo, quantity, price } = req.body;

  if (!productId || !userId || !userInfo || !quantity || price === undefined) {
    throw new ApiError(400, 'productId, userId, userInfo, quantity, and price are required');
  }

  if (!mongoose.Types.ObjectId.isValid(productId) || !mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid productId or userId');
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const order = await Order.create({
    productId,
    userId,
    userInfo,
    quantity,
    price,
    status: 'pending',
    paymentStatus: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: order,
  });
});

// @desc    Get all orders
// @route   GET /orders
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('productId', 'name price imageUrl')
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

// @desc    Get orders for a specific user
// @route   GET /orders/user/:userId
const getUserOrders = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid userId');
  }

  const orders = await Order.find({ userId })
    .populate('productId', 'name price imageUrl')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

// @desc    Update order status
// @route   PATCH /orders/:id
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid order id');
  }

  const validStatuses = ['pending', 'done', 'cancelled'];
  if (!status || !validStatuses.includes(status)) {
    throw new ApiError(400, `status must be one of: ${validStatuses.join(', ')}`);
  }

  const order = await Order.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    data: order,
  });
});

module.exports = { createOrder, getOrders, getUserOrders, updateOrderStatus };
