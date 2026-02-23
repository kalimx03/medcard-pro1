const HealthProfile = require('../models/HealthProfile');
const ScanLog = require('../models/ScanLog');

// Get emergency profile (PUBLIC ROUTE - NO AUTH)
exports.getEmergencyProfile = async (req, res) => {
  try {
    const { token } = req.params;
    const { scanId } = req.query;

    // Find profile by QR token
    const profile = await HealthProfile.findOne({ qrToken: token })
      .select('-user -qrToken -qrImageUrl -medicalDocuments -createdAt -updatedAt -__v');

    if (!profile) {
      return res.status(404).json({ message: 'Invalid or expired QR code' });
    }

    // If scanId provided, verify access was granted
    if (scanId) {
      const scanLog = await ScanLog.findById(scanId);
      if (!scanLog || !scanLog.accessGranted) {
        return res.status(403).json({ message: 'Access not granted' });
      }
    } else {
      // If no scanId, this is direct access without scanning
      // Only allow if profile is public (already filtered)
      if (!profile.isPublic) {
        return res.status(403).json({ message: 'This profile is private' });
      }
    }

    // Return safe data only
    res.json({
      success: true,
      profile: {
        fullName: profile.fullName,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender,
        bloodGroup: profile.bloodGroup,
        allergies: profile.allergies,
        chronicConditions: profile.chronicConditions,
        currentMedications: profile.currentMedications,
        pastSurgeries: profile.pastSurgeries,
        emergencyContacts: profile.emergencyContacts,
        medicalNotes: profile.medicalNotes,
        organDonor: profile.organDonor,
      },
    });
  } catch (error) {
    console.error('Get emergency profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile', error: error.message });
  }
};
