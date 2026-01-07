export const paymentGatewayConfig = {
  // Get config from environment variables
  apiKey: process.env.PAYMENT_GATEWAY_API_KEY,
  secretKey: process.env.PAYMENT_GATEWAY_SECRET_KEY,
  baseUrl: process.env.PAYMENT_GATEWAY_BASE_URL,
  
  // Payment gateway specific endpoints
  endpoints: {
    process: '/v1/payments/process',
    refund: '/v1/payments/refund',
    status: '/v1/payments/status',
    webhook: '/v1/webhooks'
  },

  // Supported payment methods
  supportedMethods: [
    'credit_card',
    'debit_card',
    'digital_wallet',
    'bank_transfer'
  ],

  // Currency codes
  supportedCurrencies: ['USD', 'EUR', 'GBP', 'INR'],

  // Timeout for API calls (in ms)
  timeout: 30000,

  // Retry configuration
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000
  }
};

export default paymentGatewayConfig;
