const Hospital = require('../models/Hospital');

// Get nearby hospitals
exports.getNearbyHospitals = async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query; // radius in meters

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const hospitals = await Hospital.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseInt(radius),
        },
      },
    }).limit(20);

    res.json({
      success: true,
      count: hospitals.length,
      hospitals,
    });
  } catch (error) {
    console.error('Get nearby hospitals error:', error);
    res.status(500).json({ message: 'Failed to fetch hospitals', error: error.message });
  }
};

// Search hospitals by name or city
exports.searchHospitals = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const hospitals = await Hospital.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { city: { $regex: query, $options: 'i' } },
        { specialties: { $in: [new RegExp(query, 'i')] } },
      ],
    }).limit(20);

    res.json({
      success: true,
      count: hospitals.length,
      hospitals,
    });
  } catch (error) {
    console.error('Search hospitals error:', error);
    res.status(500).json({ message: 'Failed to search hospitals', error: error.message });
  }
};
