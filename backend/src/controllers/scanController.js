const ScanLog = require('../models/ScanLog');
const HealthProfile = require('../models/HealthProfile');
const ConsentRequest = require('../models/ConsentRequest');
const { sendConsentRequest, sendConsentResponse } = require('../services/socketService');
const { reverseGeocode } = require('../services/geoService');
const { sendPushNotification, sendEmergencyAlert } = require('../services/notificationService');
const User = require('../models/User');

// Initiate QR scan
exports.initiateScan = async (req, res) => {
  try {
    const { qrToken, location } = req.body;

    // Find health profile
    const profile = await HealthProfile.findOne({ qrToken }).populate('user');
    if (!profile) {
      return res.status(404).json({ message: 'Invalid QR code' });
    }

    if (!profile.isPublic) {
      return res.status(403).json({ message: 'This profile is set to private' });
    }

    // Get scanner info
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent');

    // Reverse geocode location
    let geoData = null;
    if (location && location.lat && location.lng) {
      geoData = await reverseGeocode(location.lat, location.lng);
    }

    // Create scan log
    const scanLog = new ScanLog({
      profile: profile._id,
      scannerInfo: {
        ipAddress,
        userAgent,
        deviceType: /mobile/i.test(userAgent) ? 'mobile' : 'desktop',
        geolocation: geoData ? {
          lat: location.lat,
          lng: location.lng,
          city: geoData.city,
          state: geoData.state,
          country: geoData.country,
          address: geoData.address,
        } : undefined,
      },
      sessionStartTime: new Date(),
    });

    await scanLog.save();

    // Send real-time consent request
    await sendConsentRequest(profile.user._id, {
      scanId: scanLog._id,
      profileId: profile._id,
      location: {
        lat: location?.lat,
        lng: location?.lng,
        address: geoData?.address || 'Unknown location',
      },
      timeout: profile.consentTimeout,
    });

    // Send push notification
    const user = await User.findById(profile.user._id);
    if (user.deviceTokens && user.deviceTokens.length > 0) {
      await sendPushNotification(
        user.deviceTokens,
        '🚨 Emergency Access Request',
        'Someone scanned your MedCard. Tap to respond.',
        {
          type: 'consent_request',
          scanId: scanLog._id.toString(),
        }
      );
    }

    res.json({
      success: true,
      message: 'Scan initiated. Waiting for consent.',
      scanId: scanLog._id,
      timeout: profile.consentTimeout,
    });
  } catch (error) {
    console.error('Initiate scan error:', error);
    res.status(500).json({ message: 'Failed to initiate scan', error: error.message });
  }
};

// Respond to consent request
exports.respondToConsent = async (req, res) => {
  try {
    const { scanId, approved } = req.body;
    const userId = req.user._id;

    // Find scan log
    const scanLog = await ScanLog.findById(scanId).populate({
      path: 'profile',
      populate: { path: 'user' }
    });

    if (!scanLog) {
      return res.status(404).json({ message: 'Scan not found' });
    }

    // Verify ownership
    if (scanLog.profile.user._id.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Update scan log
    scanLog.consentStatus = approved ? 'approved' : 'denied';
    scanLog.consentResponseTime = new Date();
    scanLog.accessGranted = approved;
    await scanLog.save();

    // Update consent request
    await ConsentRequest.findOneAndUpdate(
      { scanId },
      {
        status: approved ? 'approved' : 'denied',
        respondedAt: new Date(),
      }
    );

    // Send response via socket
    await sendConsentResponse(scanId, approved);

    // If approved, send emergency alerts
    if (approved) {
      await sendEmergencyAlert(scanLog.profile, scanLog);
      scanLog.emergencyAlertSent = true;
      await scanLog.save();
    }

    res.json({
      success: true,
      message: approved ? 'Access granted' : 'Access denied',
    });
  } catch (error) {
    console.error('Respond to consent error:', error);
    res.status(500).json({ message: 'Failed to respond', error: error.message });
  }
};

// Get scan logs (user's own scans)
exports.getScanLogs = async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const scanLogs = await ScanLog.find({ profile: profile._id })
      .sort({ scanTimestamp: -1 })
      .limit(50);

    res.json({
      success: true,
      count: scanLogs.length,
      scanLogs,
    });
  } catch (error) {
    console.error('Get scan logs error:', error);
    res.status(500).json({ message: 'Failed to fetch scan logs', error: error.message });
  }
};
