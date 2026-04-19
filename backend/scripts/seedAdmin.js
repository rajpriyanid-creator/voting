require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const buildURI = () => {
  const user = encodeURIComponent(process.env.MONGODB_USER);
  const pass = encodeURIComponent(process.env.MONGODB_PASS);
  const host = process.env.MONGODB_HOST;
  const db   = process.env.MONGODB_DB || 'election_platform';
  const app  = process.env.MONGODB_APP || 'app';
  return `mongodb+srv://${user}:${pass}@${host}/${db}?retryWrites=true&w=majority&appName=${app}`;
};

const seedAdmin = async () => {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(buildURI());
    }

    const email = process.env.ADMIN_EMAIL || 'admin@election.com';
    const existing = await User.findOne({ email });

    if (existing) {
      // Already seeded
      return;
    }

    const admin = new User({
      voterId: 'ADMIN-001',
      email,
      password: process.env.ADMIN_PASSWORD || 'Admin@1234',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      dob: '1980-01-01',
      gender: 'Other',
      constituency: 'All',
      address: 'Admin Office',
    });

    await admin.save();
    console.log(`✅ Admin seeded: ${email} / Admin@1234`);
  } catch (error) {
    if (error.code !== 11000) {
      console.error('Seed admin error:', error.message);
    }
  }
};

seedAdmin();
module.exports = seedAdmin;
