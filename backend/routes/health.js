import express from 'express';
import { logger } from '../utils/logger.js';

const router = express.Router();

// Health check endpoint
router.get('/', (req, res) => {
  try {
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      version: '1.0.0'
    };
    
    res.status(200).json(healthStatus);
    logger.info('Health check passed');
  } catch (error) {
    logger.error('Health check failed', error);
    res.status(503).json({ 
      status: 'unhealthy',
      message: error.message 
    });
  }
});

// Readiness check
router.get('/ready', (req, res) => {
  res.status(200).json({ ready: true });
});

export default router;
