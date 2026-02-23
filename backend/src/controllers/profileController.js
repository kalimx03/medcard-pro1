const HealthProfile = require('../models/HealthProfile');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');
const QRCode = require('qrcode');

// Create health profile
exports.createProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    // Check if profile already exists
    const existingProfile = await HealthProfile.findOne({ user: userId });
    if (existingProfile) {
      return res.status(400).json({ message: 'Profile already exists. Use update endpoint.' });
    }

    // Validate emergency contacts
    if (!req.body.emergencyContacts || req.body.emergencyContacts.length < 2) {
      return res.status(400).json({ message: 'At least 2 emergency contacts are required' });
    }

    // Create profile
    const profile = new HealthProfile({
      user: userId,
      ...req.body,
    });

    await profile.save();

    // Generate QR code image
    const qrUrl = `${process.env.CLIENT_URL}/emergency/${profile.qrToken}`;
    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 600,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    // Upload QR to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(qrDataUrl, {
      folder: 'medcard/qr-codes',
      public_id: profile.qrToken,
    });

    profile.qrImageUrl = uploadResult.secure_url;
    await profile.save();

    res.status(201).json({
      success: true,
      message: 'Profile created successfully',
      profile,
    });
  } catch (error) {
    console.error('Create profile error:', error);
    res.status(500).json({ message: 'Failed to create profile', error: error.message });
  }
};

// Get user's profile
exports.getProfile = async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile', error: error.message });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    // Update fields
    const updateFields = [
      'fullName', 'dateOfBirth', 'gender', 'bloodGroup',
      'allergies', 'chronicConditions', 'currentMedications',
      'pastSurgeries', 'emergencyContacts', 'medicalNotes',
      'organDonor', 'consentTimeout', 'isPublic'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    await profile.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

// Regenerate QR code
exports.regenerateQR = async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    // Generate new token
    const crypto = require('crypto');
    profile.qrToken = crypto.randomBytes(32).toString('hex');

    // Generate new QR image
    const qrUrl = `${process.env.CLIENT_URL}/emergency/${profile.qrToken}`;
    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 600,
      margin: 2,
    });

    // Upload to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(qrDataUrl, {
      folder: 'medcard/qr-codes',
      public_id: profile.qrToken,
    });

    profile.qrImageUrl = uploadResult.secure_url;
    await profile.save();

    res.json({
      success: true,
      message: 'QR code regenerated successfully',
      qrToken: profile.qrToken,
      qrImageUrl: profile.qrImageUrl,
    });
  } catch (error) {
    console.error('Regenerate QR error:', error);
    res.status(500).json({ message: 'Failed to regenerate QR', error: error.message });
  }
};

// Upload medical document
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const profile = await HealthProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'medcard/documents',
      resource_type: 'auto',
    });

    // Add document to profile
    profile.medicalDocuments.push({
      name: req.body.name || req.file.originalname,
      url: result.secure_url,
      type: req.body.type || 'other',
    });

    await profile.save();

    res.json({
      success: true,
      message: 'Document uploaded successfully',
      document: profile.medicalDocuments[profile.medicalDocuments.length - 1],
    });
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json({ message: 'Failed to upload document', error: error.message });
  }
};
