const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Hospital = require('../models/Hospital');

// Load environment variables
dotenv.config();

// Sample hospital data with real coordinates
const hospitals = [
  {
    name: "AIIMS Delhi",
    address: "Ansari Nagar, Aurobindo Marg, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.2088, 28.5665] // [longitude, latitude]
    },
    phone: "+91-11-26588500",
    emergencyNumber: "+91-11-26588999",
    email: "info@aiims.edu",
    website: "https://www.aiims.edu",
    specialties: ["Cardiology", "Neurology", "Trauma", "Oncology", "Pediatrics"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan"],
    rating: 4.8,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Apollo Hospital Delhi",
    address: "Mathura Road, Sarita Vihar, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.2738, 28.5510]
    },
    phone: "+91-11-26925858",
    emergencyNumber: "+91-11-26925801",
    email: "delhi@apollohospitals.com",
    website: "https://www.apollohospitals.com",
    specialties: ["Cardiology", "Orthopedics", "Neurosurgery", "Gastroenterology"],
    facilities: ["ICU", "Emergency", "Blood Bank", "Cath Lab", "Dialysis"],
    rating: 4.6,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Max Super Speciality Hospital",
    address: "Press Enclave Road, Saket, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.2150, 28.5283]
    },
    phone: "+91-11-40554050",
    emergencyNumber: "+91-11-40554051",
    email: "info@maxhealthcare.com",
    website: "https://www.maxhealthcare.in",
    specialties: ["Cardiology", "Neurology", "Kidney Transplant", "Liver Transplant"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan", "Cath Lab"],
    rating: 4.5,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Fortis Escorts Heart Institute",
    address: "Okhla Road, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.2833, 28.5617]
    },
    phone: "+91-11-47135000",
    emergencyNumber: "+91-11-47135101",
    email: "info@fortishealthcare.com",
    website: "https://www.fortishealthcare.com",
    specialties: ["Cardiology", "Cardiac Surgery", "Vascular Surgery"],
    facilities: ["ICU", "Emergency", "Blood Bank", "Cath Lab", "CCU"],
    rating: 4.7,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Sir Ganga Ram Hospital",
    address: "Rajinder Nagar, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.1876, 28.6413]
    },
    phone: "+91-11-25861621",
    emergencyNumber: "+91-11-25861622",
    email: "info@sgrh.com",
    website: "https://www.sgrh.com",
    specialties: ["Multi-Specialty", "Kidney Transplant", "Liver Transplant", "Neurology"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan", "Dialysis"],
    rating: 4.4,
    isVerified: true,
    is24x7: true
  },
  {
    name: "BLK Super Speciality Hospital",
    address: "Pusa Road, Rajendra Place, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.1795, 28.6449]
    },
    phone: "+91-11-30403040",
    emergencyNumber: "+91-11-30403041",
    email: "info@blkhospital.com",
    website: "https://www.blkhospital.com",
    specialties: ["Oncology", "Cardiology", "Neurosurgery", "Orthopedics"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan", "Linear Accelerator"],
    rating: 4.3,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Indraprastha Apollo Hospital",
    address: "Sarita Vihar, Delhi Mathura Road, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.2738, 28.5510]
    },
    phone: "+91-11-26925858",
    emergencyNumber: "+91-11-26925801",
    email: "ipapollo@apollohospitals.com",
    website: "https://www.apollohospitals.com",
    specialties: ["Multi-Specialty", "Organ Transplant", "Cardiology", "Neurology"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan", "Cath Lab"],
    rating: 4.5,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Manipal Hospital Delhi",
    address: "Dwarka Sector 6, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.0439, 28.5710]
    },
    phone: "+91-11-49250000",
    emergencyNumber: "+91-11-49250001",
    email: "info@manipalhospitals.com",
    website: "https://www.manipalhospitals.com",
    specialties: ["Multi-Specialty", "Cardiology", "Neurosurgery", "Orthopedics"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan"],
    rating: 4.2,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Artemis Hospital Gurgaon",
    address: "Sector 51, Gurgaon, Haryana",
    city: "Gurgaon",
    state: "Haryana",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.0439, 28.4189]
    },
    phone: "+91-124-4511111",
    emergencyNumber: "+91-124-4511112",
    email: "info@artemishospitals.com",
    website: "https://www.artemishospitals.com",
    specialties: ["Cardiology", "Oncology", "Neurosurgery", "Orthopedics"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan", "PET CT"],
    rating: 4.4,
    isVerified: true,
    is24x7: true
  },
  {
    name: "Medanta - The Medicity",
    address: "Sector 38, Gurgaon, Haryana",
    city: "Gurgaon",
    state: "Haryana",
    country: "India",
    location: {
      type: "Point",
      coordinates: [77.0266, 28.4089]
    },
    phone: "+91-124-4141414",
    emergencyNumber: "+91-124-4834000",
    email: "info@medanta.org",
    website: "https://www.medanta.org",
    specialties: ["Cardiology", "Liver Transplant", "Kidney Transplant", "Neuroscience"],
    facilities: ["ICU", "Emergency", "Blood Bank", "MRI", "CT Scan", "Cath Lab"],
    rating: 4.6,
    isVerified: true,
    is24x7: true
  }
];

const seedHospitals = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing hospitals
    await Hospital.deleteMany({});
    console.log('🗑️ Cleared existing hospitals');

    // Insert new hospitals
    await Hospital.insertMany(hospitals);
    console.log(`✅ Seeded ${hospitals.length} hospitals`);

    // Create geospatial index
    await Hospital.collection.createIndex({ location: '2dsphere' });
    console.log('✅ Created geospatial index');

    console.log('🎉 Hospital seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding hospitals:', error);
    process.exit(1);
  }
};

seedHospitals();
