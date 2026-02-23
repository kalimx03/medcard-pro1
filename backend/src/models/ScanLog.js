const mongoose = require('mongoose');

const scanLogSchema = new mongoose.Schema({
  profile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HealthProfile',
    required: true
  },
  scannerInfo: {
    ipAddress: String,
    userAgent: String,
    deviceType: String,
    geolocation: {
      lat: Number,
      lng: Number,
      city: String,
      state: String,
      country: String,
      address: String
    }
  },
  consentStatus: {
    type: String,
    enum: ['pending', 'approved', 'denied', 'auto-approved'],
    default: 'pending'
  },
  consentResponseTime: Date,
  accessGranted: {
    type: Boolean,
    default: false
  },
  emergencyAlertSent: {
    type: Boolean,
    default: false
  },
  emergencyContactsNotified: [String],
  sessionStartTime: Date,
  sessionEndTime: Date,
  sessionDuration: Number,
  scanTimestamp: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient querying
scanLogSchema.index({ profile: 1, scanTimestamp: -1 });

module.exports = mongoose.model('ScanLog', scanLogSchema);
