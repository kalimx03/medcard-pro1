const geoip = require('geoip-lite');
const axios = require('axios');

// Get location from IP
const getLocationFromIP = (ip) => {
  const geo = geoip.lookup(ip);
  if (!geo) return null;

  return {
    lat: geo.ll[0],
    lng: geo.ll[1],
    city: geo.city || 'Unknown',
    state: geo.region || 'Unknown',
    country: geo.country || 'Unknown',
  };
};

// Reverse geocode coordinates to address
const reverseGeocode = async (lat, lng) => {
  try {
    // Using OpenStreetMap Nominatim (free, no API key required)
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      {
        headers: {
          'User-Agent': 'MedCardPro/1.0'
        }
      }
    );

    if (response.data && response.data.display_name) {
      return {
        address: response.data.display_name,
        city: response.data.address?.city || response.data.address?.town || 'Unknown',
        state: response.data.address?.state || 'Unknown',
        country: response.data.address?.country || 'Unknown',
      };
    }

    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};

// Alternative: Google Maps Geocoding (if API key is available)
const reverseGeocodeGoogle = async (lat, lng) => {
  if (!process.env.GOOGLE_MAPS_API_KEY) {
    return reverseGeocode(lat, lng); // Fallback to OSM
  }

  try {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.GOOGLE_MAPS_API_KEY}` 
    );

    if (response.data.results && response.data.results.length > 0) {
      const result = response.data.results[0];
      const components = result.address_components;

      return {
        address: result.formatted_address,
        city: components.find(c => c.types.includes('locality'))?.long_name || 'Unknown',
        state: components.find(c => c.types.includes('administrative_area_level_1'))?.long_name || 'Unknown',
        country: components.find(c => c.types.includes('country'))?.long_name || 'Unknown',
      };
    }

    return null;
  } catch (error) {
    console.error('Google geocoding error:', error);
    return reverseGeocode(lat, lng); // Fallback
  }
};

module.exports = {
  getLocationFromIP,
  reverseGeocode,
  reverseGeocodeGoogle,
};
