# Payment Gateway Backend

A simple Node.js backend API for payment gateway integration.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file with your payment gateway credentials

3. Run the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Payment Endpoints
- `POST /api/payments/process` - Process a payment
- `GET /api/payments/:transactionId` - Get payment status
- `POST /api/payments/refund` - Refund a payment
- `GET /api/payments/history` - Get payment history

### Health Check
- `GET /health` - Check server health

## Project Structure

```
backend/
├── server.js                 # Main entry point
├── config/
│   └── paymentGateway.js    # Payment gateway configuration
├── routes/
│   ├── health.js            # Health check routes
│   └── payments.js          # Payment routes
├── controllers/
│   └── paymentController.js # Payment business logic
├── services/
│   └── paymentService.js    # External API calls to payment gateway
├── middleware/
│   └── errorHandler.js      # Global error handling
├── utils/
│   └── logger.js            # Logging utility
├── .env                     # Environment variables
└── .gitignore              # Git ignore file
```

## Payment Flow

1. Frontend sends payment details to `/api/payments/process`
2. Backend validates the request
3. Backend calls payment gateway API
4. Payment gateway processes and returns status
5. Backend stores transaction and returns response to frontend
