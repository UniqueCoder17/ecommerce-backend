const express = require('express');
const router = express.Router();
const {
  addToWishlist,
  getUserWishlist,
  removeWishlistItem,
} = require('../controllers/wishlistController');

router.route('/').post(addToWishlist);
router.route('/:userId').get(getUserWishlist);
router.route('/:id').delete(removeWishlistItem);

module.exports = router;
