const mongoose = require('mongoose');
const stripe = require('../config/stripe');
const Order = require('../models/Order');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../middleware/ApiError');

// @desc    Create a Stripe payment intent
// @route   POST /create-payment-intent
// @body    { "amount": 1000 }  // amount in the smallest currency unit (e.g. cents)
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { amount, currency, orderId } = req.body;

  if (!amount || amount <= 0) {
    throw new ApiError(400, 'A valid amount is required');
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount),
    currency: currency || 'usd',
    metadata: orderId ? { orderId } : undefined,
    automatic_payment_methods: { enabled: true },
  });

  res.status(200).json({
    success: true,
    clientSecret: paymentIntent.client_secret,
  });
});

// @desc    Confirm a successful payment and update the linked order
// @route   POST /payments/confirm
// @body    { "orderId": "...", "paymentIntentId": "..." }
const confirmPayment = asyncHandler(async (req, res) => {
  const { orderId, paymentIntentId } = req.body;

  if (!orderId || !paymentIntentId) {
    throw new ApiError(400, 'orderId and paymentIntentId are required');
  }

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ApiError(400, 'Invalid orderId');
  }

  // Verify the payment actually succeeded with Stripe before trusting the client
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (paymentIntent.status !== 'succeeded') {
    throw new ApiError(400, `Payment has not succeeded (status: ${paymentIntent.status})`);
  }

  const order = await Order.findByIdAndUpdate(
    orderId,
    {
      paymentStatus: 'paid',
      paymentIntentId,
      // status intentionally stays "pending" until the order is processed/fulfilled
    },
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.status(200).json({
    success: true,
    message: 'Payment confirmed and order updated',
    data: order,
  });
});

module.exports = { createPaymentIntent, confirmPayment };
