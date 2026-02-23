const admin = require('firebase-admin');
const twilio = require('twilio');
const nodemailer = require('nodemailer');

// Initialize Firebase Admin
const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Initialize Twilio (if credentials provided)
let twilioClient;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

// Initialize Email Transporter
const emailTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Send Push Notification
const sendPushNotification = async (deviceTokens, title, body, data = {}) => {
  if (!deviceTokens || deviceTokens.length === 0) {
    console.log('No device tokens to send notification');
    return;
  }

  const message = {
    notification: {
      title,
      body,
    },
    data,
    tokens: deviceTokens,
  };

  try {
    const response = await admin.messaging().sendMulticast(message);
    console.log(`✅ Successfully sent ${response.successCount} notifications`);
    if (response.failureCount > 0) {
      console.log(`❌ Failed to send ${response.failureCount} notifications`);
    }
    return response;
  } catch (error) {
    console.error('Error sending push notification:', error);
    throw error;
  }
};

// Send SMS
const sendSMS = async (to, message) => {
  if (!twilioClient) {
    console.log('Twilio not configured, skipping SMS');
    return;
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to,
    });
    console.log(`✅ SMS sent to ${to}: ${result.sid}`);
    return result;
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
};

// Send Email
const sendEmail = async (to, subject, html) => {
  try {
    const info = await emailTransporter.sendMail({
      from: `"MedCard Pro" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Emergency Alert to Contacts
const sendEmergencyAlert = async (profile, scanLog) => {
  const { emergencyContacts } = profile;
  const { scannerInfo } = scanLog;

  const location = scannerInfo.geolocation;
  const mapLink = `https://www.google.com/maps?q=${location.lat},${location.lng}`;

  const message = `🚨 EMERGENCY ALERT: ${profile.fullName}'s MedCard was accessed.\n\nLocation: ${location.address}\nTime: ${new Date().toLocaleString()}\n\nView on map: ${mapLink}`;

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #dc2626;">🚨 Emergency Alert</h2>
      <p><strong>${profile.fullName}'s</strong> MedCard was accessed in an emergency situation.</p>
      
      <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>📍 Location:</strong> ${location.address}</p>
        <p><strong>🕐 Time:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>📱 Device:</strong> ${scannerInfo.userAgent}</p>
      </div>
      
      <a href="${mapLink}" style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 10px;">
        View Location on Map
      </a>
      
      <p style="margin-top: 30px; color: #666; font-size: 14px;">
        This is an automated alert from MedCard Pro. If this was not an actual emergency, please contact ${profile.fullName} immediately.
      </p>
    </div>
  `;

  // Send to all emergency contacts
  const promises = emergencyContacts.map(async (contact) => {
    const results = [];

    // Send SMS
    if (contact.phone && twilioClient) {
      try {
        await sendSMS(contact.phone, message);
        results.push({ type: 'sms', status: 'sent', to: contact.phone });
      } catch (error) {
        results.push({ type: 'sms', status: 'failed', to: contact.phone });
      }
    }

    // Send Email
    if (contact.email) {
      try {
        await sendEmail(
          contact.email,
          `🚨 Emergency Alert: ${profile.fullName}`,
          emailHtml
        );
        results.push({ type: 'email', status: 'sent', to: contact.email });
      } catch (error) {
        results.push({ type: 'email', status: 'failed', to: contact.email });
      }
    }

    return results;
  });

  const results = await Promise.all(promises);
  return results.flat();
};

module.exports = {
  sendPushNotification,
  sendSMS,
  sendEmail,
  sendEmergencyAlert,
};
