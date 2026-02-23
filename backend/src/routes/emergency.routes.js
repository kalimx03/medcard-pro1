const express = require('express');
const router = express.Router();
const emergencyController = require('../controllers/emergencyController');

// Public route - no authentication
router.get('/:token', emergencyController.getEmergencyProfile);

module.exports = router;
