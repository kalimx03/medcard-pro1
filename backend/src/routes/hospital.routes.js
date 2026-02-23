const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');

router.get('/nearby', hospitalController.getNearbyHospitals);
router.get('/search', hospitalController.searchHospitals);

module.exports = router;
