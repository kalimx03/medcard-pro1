const express = require('express');
const router = express.Router();
const scanController = require('../controllers/scanController');
const { protect } = require('../middleware/authMiddleware');
const { scanLimiter } = require('../middleware/rateLimiter');

router.post('/initiate', scanLimiter, scanController.initiateScan);
router.post('/respond', protect, scanController.respondToConsent);
router.get('/logs', protect, scanController.getScanLogs);

module.exports = router;
