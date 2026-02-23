const mongoose = require('mongoose');

const consentRequestSchema = new mongoose.Schema({
  scanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ScanLog',
    required: true
  },
  profileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HealthProfile',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'denied', 'expired'],
    default: 'pending'
  },
  scannerLocation: {
    lat: Number,
    lng: Number,
    address: String
  },
  expiresAt: {
    type: Date,
    required: true
  },
  respondedAt: Date
}, {
  timestamps: true
});

// Auto-delete expired consent requests after 24 hours
consentRequestSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('ConsentRequest', consentRequestSchema);
