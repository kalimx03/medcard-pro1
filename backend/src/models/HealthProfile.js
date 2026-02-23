const mongoose = require('mongoose');
const crypto = require('crypto');

const emergencyContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  relation: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String
  },
  isPrimary: {
    type: Boolean,
    default: false
  }
});

const medicationSchema = new mongoose.Schema({
  name: String,
  dosage: String,
  frequency: String
});

const documentSchema = new mongoose.Schema({
  name: String,
  url: String,
  type: {
    type: String,
    enum: ['prescription', 'lab_report', 'xray', 'insurance', 'other']
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

const healthProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fullName: {
    type: String,
    required: true
  },
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other']
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
    required: true
  },
  allergies: [{
    type: String
  }],
  chronicConditions: [{
    type: String
  }],
  currentMedications: [medicationSchema],
  pastSurgeries: [{
    type: String
  }],
  emergencyContacts: {
    type: [emergencyContactSchema],
    validate: {
      validator: function(contacts) {
        return contacts.length >= 2 && contacts.length <= 5;
      },
      message: 'Must have between 2 and 5 emergency contacts'
    }
  },
  medicalNotes: {
    type: String
  },
  organDonor: {
    type: Boolean,
    default: false
  },
  qrToken: {
    type: String,
    unique: true,
    index: true
  },
  qrImageUrl: {
    type: String
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  consentTimeout: {
    type: Number,
    default: 60 // seconds
  },
  medicalDocuments: [documentSchema]
}, {
  timestamps: true
});

// Generate unique QR token before saving
healthProfileSchema.pre('save', async function(next) {
  if (!this.qrToken) {
    this.qrToken = crypto.randomBytes(32).toString('hex');
  }
  next();
});

module.exports = mongoose.model('HealthProfile', healthProfileSchema);
