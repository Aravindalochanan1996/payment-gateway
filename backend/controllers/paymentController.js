import { v4 as uuidv4 } from 'uuid';
import paymentService from '../services/paymentService.js';
import { logger } from '../utils/logger.js';

// In-memory transaction store (replace with database in production)
const transactions = new Map();

/**
 * Process payment controller
 */
export async function processPayment(req, res, next) {
  try {
    const { amount, currency, description, customer, paymentMethod, orderId } = req.body;

    // Validate required fields
    if (!amount || !currency || !customer || !paymentMethod) {
      return res.status(400).json({
        error: 'Missing required fields: amount, currency, customer, paymentMethod'
      });
    }

    const transactionId = uuidv4();

    // Call payment service
    const paymentResponse = await paymentService.processPayment({
      amount,
      currency,
      description,
      customer,
      paymentMethod,
      orderId: orderId || transactionId
    });

    // Store transaction locally
    transactions.set(transactionId, {
      transactionId,
      ...paymentResponse,
      localTransactionId: transactionId,
      createdAt: new Date().toISOString(),
      status: paymentResponse.status || 'processing'
    });

    logger.info('Payment processed', { transactionId });

    res.status(200).json({
      success: true,
      transactionId,
      message: 'Payment processed successfully',
      data: paymentResponse
    });
  } catch (error) {
    logger.error('Payment processing error', error);
    next(error);
  }
}

/**
 * Get payment status controller
 */
export async function getPaymentStatus(req, res, next) {
  try {
    const { transactionId } = req.params;

    if (!transactionId) {
      return res.status(400).json({ error: 'Transaction ID is required' });
    }

    // Check local transactions first
    const localTransaction = transactions.get(transactionId);
    if (localTransaction) {
      return res.status(200).json({
        success: true,
        data: localTransaction
      });
    }

    // If not found locally, check with payment gateway
    const paymentStatus = await paymentService.getPaymentStatus(transactionId);

    res.status(200).json({
      success: true,
      data: paymentStatus
    });
  } catch (error) {
    logger.error('Error fetching payment status', error);
    next(error);
  }
}

/**
 * Refund payment controller
 */
export async function refundPayment(req, res, next) {
  try {
    const { transactionId, amount } = req.body;

    if (!transactionId) {
      return res.status(400).json({ error: 'Transaction ID is required' });
    }

    // Process refund
    const refundResponse = await paymentService.refundPayment(transactionId, amount);

    // Update local transaction
    const transaction = transactions.get(transactionId);
    if (transaction) {
      transaction.refundId = refundResponse.refund_id;
      transaction.refundStatus = refundResponse.status;
      transaction.refundedAt = new Date().toISOString();
      if (amount) {
        transaction.refundedAmount = amount;
      }
    }

    logger.info('Payment refunded', { transactionId, refundId: refundResponse.refund_id });

    res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      data: refundResponse
    });
  } catch (error) {
    logger.error('Refund processing error', error);
    next(error);
  }
}

/**
 * Get payment history controller
 */
export async function getPaymentHistory(req, res, next) {
  try {
    const { limit = 10, offset = 0 } = req.query;

    const allTransactions = Array.from(transactions.values());
    const history = allTransactions
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.status(200).json({
      success: true,
      data: history,
      total: allTransactions.length,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    logger.error('Error fetching payment history', error);
    next(error);
  }
}

export default {
  processPayment,
  getPaymentStatus,
  refundPayment,
  getPaymentHistory
};
