const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../middleware/ApiError');

// @desc    Add a product to cart
// @route   POST /cart
const addToCart = asyncHandler(async (req, res) => {
  const { userId, productId, quantity } = req.body;

  if (!userId || !productId) {
    throw new ApiError(400, 'userId and productId are required');
  }

  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid userId or productId');
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // If the item is already in the cart, increase quantity instead of duplicating
  let cartItem = await Cart.findOne({ userId, productId });

  if (cartItem) {
    cartItem.quantity += quantity || 1;
    await cartItem.save();
  } else {
    cartItem = await Cart.create({
      userId,
      productId,
      quantity: quantity || 1,
    });
  }

  res.status(201).json({
    success: true,
    message: 'Product added to cart',
    data: cartItem,
  });
});

// @desc    Get a user's cart
// @route   GET /cart/:userId
const getUserCart = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid userId');
  }

  const cartItems = await Cart.find({ userId }).populate('productId');

  res.status(200).json({
    success: true,
    count: cartItems.length,
    data: cartItems,
  });
});

// @desc    Update cart item quantity
// @route   PATCH /cart/:id
const updateCartItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid cart item id');
  }

  if (!quantity || quantity < 1) {
    throw new ApiError(400, 'quantity must be at least 1');
  }

  const cartItem = await Cart.findByIdAndUpdate(
    id,
    { quantity },
    { new: true, runValidators: true }
  );

  if (!cartItem) {
    throw new ApiError(404, 'Cart item not found');
  }

  res.status(200).json({
    success: true,
    message: 'Cart item updated successfully',
    data: cartItem,
  });
});

// @desc    Remove a cart item
// @route   DELETE /cart/:id
const removeCartItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid cart item id');
  }

  const cartItem = await Cart.findByIdAndDelete(id);

  if (!cartItem) {
    throw new ApiError(404, 'Cart item not found');
  }

  res.status(200).json({
    success: true,
    message: 'Cart item removed successfully',
    data: {},
  });
});

module.exports = { addToCart, getUserCart, updateCartItem, removeCartItem };
