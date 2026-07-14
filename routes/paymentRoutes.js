const express = require('express');
const router = express.Router();
const { createPaymentIntent, confirmPayment } = require('../controllers/paymentController');

router.route('/create-payment-intent').post(createPaymentIntent);
router.route('/payments/confirm').post(confirmPayment);

module.exports = router;
