const express = require('express');
const router = express.Router();
const checkoutController = require('../controllers/checkoutController');

router.post('/process', checkoutController.processCheckout);
router.get('/success', checkoutController.paymentSuccess);
router.get('/cancel', checkoutController.paymentCancel);

module.exports = router;
