const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getUserOrders,
  updateOrderStatus,
} = require('../controllers/orderController');

router.route('/').post(createOrder).get(getOrders);
router.route('/user/:userId').get(getUserOrders);
router.route('/:id').patch(updateOrderStatus);

module.exports = router;
