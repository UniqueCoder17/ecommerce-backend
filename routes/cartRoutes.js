const express = require('express');
const router = express.Router();
const {
  addToCart,
  getUserCart,
  updateCartItem,
  removeCartItem,
} = require('../controllers/cartController');

router.route('/').post(addToCart);
router.route('/:userId').get(getUserCart);
router.route('/:id').patch(updateCartItem).delete(removeCartItem);

module.exports = router;
