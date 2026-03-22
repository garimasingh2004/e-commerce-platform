const router = require('express').Router();
const { createPaymentIntent, stripeWebhook } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Webhook uses raw body — must come before protect middleware
router.post('/webhook', stripeWebhook);
router.post('/create-intent', protect, createPaymentIntent);

module.exports = router;
