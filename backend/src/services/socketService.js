const ConsentRequest = require('../models/ConsentRequest');
const ScanLog = require('../models/ScanLog');

let io;

const initSocket = (socketIO) => {
  io = socketIO;

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    // User joins their personal room
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    // Scanner joins scan room
    socket.on('join_scan', (scanId) => {
      socket.join(`scan_${scanId}`);
      console.log(`Scanner joined scan room: ${scanId}`);
    });

    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.id);
    });
  });
};

const sendConsentRequest = async (userId, scanData) => {
  if (!io) {
    console.error('Socket.io not initialized');
    return;
  }

  try {
    // Create consent request record
    const consentRequest = new ConsentRequest({
      scanId: scanData.scanId,
      profileId: scanData.profileId,
      userId,
      scannerLocation: scanData.location,
      expiresAt: new Date(Date.now() + scanData.timeout * 1000)
    });
    await consentRequest.save();

    // Emit real-time notification to victim's device(s)
    io.to(`user_${userId}`).emit('consent_request', {
      requestId: consentRequest._id,
      scanId: scanData.scanId,
      location: scanData.location,
      timestamp: new Date(),
      timeout: scanData.timeout
    });

    console.log(`📲 Consent request sent to user ${userId}`);

    // Set auto-approval timeout
    setTimeout(async () => {
      const request = await ConsentRequest.findById(consentRequest._id);
      if (request && request.status === 'pending') {
        // Auto-approve if no response
        request.status = 'auto-approved';
        request.respondedAt = new Date();
        await request.save();

        // Update scan log
        await ScanLog.findByIdAndUpdate(scanData.scanId, {
          consentStatus: 'auto-approved',
          consentResponseTime: new Date(),
          accessGranted: true
        });

        // Notify scanner
        io.to(`scan_${scanData.scanId}`).emit('consent_result', {
          approved: true,
          auto: true
        });

        console.log(`⏱️ Auto-approved scan ${scanData.scanId}`);
      }
    }, scanData.timeout * 1000);

  } catch (error) {
    console.error('Error sending consent request:', error);
  }
};

const sendConsentResponse = async (scanId, approved) => {
  if (!io) return;

  io.to(`scan_${scanId}`).emit('consent_result', {
    approved,
    auto: false
  });
};

module.exports = {
  initSocket,
  sendConsentRequest,
  sendConsentResponse
};
