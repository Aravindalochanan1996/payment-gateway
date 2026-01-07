import express from 'express';
import {
  processPayment,
  getPaymentStatus,
  refundPayment,
  getPaymentHistory
} from '../controllers/paymentController.js';

const router = express.Router();

/**
 * Payment Routes
 */

// Process a new payment
router.post('/process', processPayment);

// Get payment status by transaction ID
router.get('/:transactionId', getPaymentStatus);

// Refund a payment
router.post('/refund', refundPayment);

// Get payment history
router.get('/', getPaymentHistory);

export default router;
