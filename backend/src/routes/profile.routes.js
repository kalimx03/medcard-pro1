const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const multer = require('multer');

const upload = multer({ dest: 'uploads/' });

router.post('/', protect, profileController.createProfile);
router.get('/', protect, profileController.getProfile);
router.put('/', protect, profileController.updateProfile);
router.post('/regenerate-qr', protect, profileController.regenerateQR);
router.post('/upload-document', protect, upload.single('document'), profileController.uploadDocument);

module.exports = router;
