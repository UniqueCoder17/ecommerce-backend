const mongoose = require('mongoose');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../middleware/ApiError');

// @desc    Add a product to wishlist
// @route   POST /wishlist
const addToWishlist = asyncHandler(async (req, res) => {
  const { userId, productId } = req.body;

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

  const existing = await Wishlist.findOne({ userId, productId });
  if (existing) {
    throw new ApiError(400, 'Product is already in the wishlist');
  }

  const wishlistItem = await Wishlist.create({ userId, productId });

  res.status(201).json({
    success: true,
    message: 'Product added to wishlist',
    data: wishlistItem,
  });
});

// @desc    Get a user's wishlist
// @route   GET /wishlist/:userId
const getUserWishlist = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid userId');
  }

  const wishlist = await Wishlist.find({ userId }).populate('productId');

  res.status(200).json({
    success: true,
    count: wishlist.length,
    data: wishlist,
  });
});

// @desc    Remove a wishlist item
// @route   DELETE /wishlist/:id
const removeWishlistItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid wishlist item id');
  }

  const wishlistItem = await Wishlist.findByIdAndDelete(id);

  if (!wishlistItem) {
    throw new ApiError(404, 'Wishlist item not found');
  }

  res.status(200).json({
    success: true,
    message: 'Wishlist item removed successfully',
    data: {},
  });
});

module.exports = { addToWishlist, getUserWishlist, removeWishlistItem };
