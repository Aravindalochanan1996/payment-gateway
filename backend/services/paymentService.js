import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger.js';
import paymentGatewayConfig from '../config/paymentGateway.js';

export class PaymentService {
  constructor() {
    // Check if we're in test/mock mode
    this.mockMode = process.env.PAYMENT_MOCK_MODE === 'true' || 
                    !paymentGatewayConfig.apiKey || 
                    paymentGatewayConfig.apiKey === 'your_api_key_here';

    if (!this.mockMode) {
      this.apiClient = axios.create({
        baseURL: paymentGatewayConfig.baseUrl,
        timeout: paymentGatewayConfig.timeout,
        headers: {
          'Authorization': `Bearer ${paymentGatewayConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
    }

    if (this.mockMode) {
      logger.info('Payment Service running in MOCK MODE - no real transactions');
    }
  }

  /**
   * Process a payment request
   * @param {Object} paymentData - Payment details
   * @returns {Promise<Object>} Payment response
   */
  async processPayment(paymentData) {
    try {
      logger.info('Processing payment', { amount: paymentData.amount, currency: paymentData.currency });
      
      // Validate payment data
      this.validatePaymentData(paymentData);

      // If in mock mode, return simulated response
      if (this.mockMode) {
        return this.mockProcessPayment(paymentData);
      }

      // Call payment gateway API
      const response = await this.apiClient.post(
        paymentGatewayConfig.endpoints.process,
        {
          amount: paymentData.amount,
          currency: paymentData.currency,
          description: paymentData.description,
          customer: paymentData.customer,
          payment_method: paymentData.paymentMethod,
          metadata: {
            order_id: paymentData.orderId,
            timestamp: new Date().toISOString()
          }
        }
      );

      logger.info('Payment processed successfully', { transactionId: response.data.transaction_id });
      return response.data;
    } catch (error) {
      logger.error('Payment processing failed', error.message);
      throw {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || error.message || 'Payment processing failed'
      };
    }
  }

  /**
   * Mock payment processing for testing
   * @param {Object} paymentData - Payment details
   * @returns {Promise<Object>} Simulated payment response
   */
  mockProcessPayment(paymentData) {
    const transactionId = uuidv4();
    
    // Simulate occasional failures (10% chance)
    const shouldFail = Math.random() < 0.1;
    
    if (shouldFail) {
      throw {
        statusCode: 402,
        message: 'Insufficient funds'
      };
    }

    // Simulate different statuses
    const statuses = ['completed', 'processing', 'completed'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    return {
      transaction_id: transactionId,
      status: status,
      amount: paymentData.amount,
      currency: paymentData.currency,
      customer: paymentData.customer,
      payment_method: paymentData.paymentMethod,
      description: paymentData.description,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      metadata: {
        order_id: paymentData.orderId,
        mode: 'TEST'
      }
    };
  }

  /**
   * Refund a payment
   * @param {string} transactionId - Original transaction ID
   * @param {number} amount - Amount to refund (optional, full refund if not provided)
   * @returns {Promise<Object>} Refund response
   */
  async refundPayment(transactionId, amount = null) {
    try {
      logger.info('Processing refund', { transactionId, amount });

      if (this.mockMode) {
        return this.mockRefundPayment(transactionId, amount);
      }

      const response = await this.apiClient.post(
        paymentGatewayConfig.endpoints.refund,
        {
          transaction_id: transactionId,
          amount: amount,
          reason: 'Customer requested refund'
        }
      );

      logger.info('Refund processed successfully', { refundId: response.data.refund_id });
      return response.data;
    } catch (error) {
      logger.error('Refund processing failed', error);
      throw {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || 'Refund processing failed'
      };
    }
  }

  /**
   * Mock refund processing for testing
   * @param {string} transactionId - Transaction ID
   * @param {number} amount - Refund amount
   * @returns {Promise<Object>} Simulated refund response
   */
  mockRefundPayment(transactionId, amount) {
    const refundId = uuidv4();
    
    return {
      refund_id: refundId,
      transaction_id: transactionId,
      status: 'completed',
      amount: amount || 'full',
      created_at: new Date().toISOString(),
      metadata: {
        mode: 'TEST'
      }
    };
  }

  /**
   * Get payment status
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Object>} Payment status
   */
  async getPaymentStatus(transactionId) {
    try {
      logger.info('Fetching payment status', { transactionId });

      if (this.mockMode) {
        return this.mockGetPaymentStatus(transactionId);
      }

      const response = await this.apiClient.get(
        `${paymentGatewayConfig.endpoints.status}/${transactionId}`
      );

      return response.data;
    } catch (error) {
      logger.error('Failed to fetch payment status', error);
      throw {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || 'Failed to fetch payment status'
      };
    }
  }

  /**
   * Mock get payment status for testing
   * @param {string} transactionId - Transaction ID
   * @returns {Promise<Object>} Simulated payment status
   */
  mockGetPaymentStatus(transactionId) {
    const statuses = ['completed', 'processing', 'pending'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    return {
      success: true,
      data: {
        transaction_id: transactionId,
        status: status,
        created_at: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        updated_at: new Date().toISOString(),
        metadata: {
          mode: 'TEST'
        }
      }
    };
  }

  /**
   * Validate payment data
   * @param {Object} paymentData - Payment data to validate
   */
  validatePaymentData(paymentData) {
    const { amount, currency, paymentMethod, customer } = paymentData;

    if (!amount || amount <= 0) {
      throw { statusCode: 400, message: 'Invalid amount' };
    }

    if (!currency || !paymentGatewayConfig.supportedCurrencies.includes(currency)) {
      throw { statusCode: 400, message: 'Unsupported currency' };
    }

    if (!paymentMethod || !paymentGatewayConfig.supportedMethods.includes(paymentMethod)) {
      throw { statusCode: 400, message: 'Unsupported payment method' };
    }

    if (!customer || !customer.email) {
      throw { statusCode: 400, message: 'Customer email is required' };
    }
  }
}

export default new PaymentService();
