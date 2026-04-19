const mongoose = require('mongoose');

const buildURI = () => {
  // Build URI programmatically so encodeURIComponent handles special chars in password
  const user = encodeURIComponent(process.env.MONGODB_USER);
  const pass = encodeURIComponent(process.env.MONGODB_PASS);
  const host = process.env.MONGODB_HOST;
  const db   = process.env.MONGODB_DB || 'election_platform';
  const app  = process.env.MONGODB_APP || 'app';
  return `mongodb+srv://${user}:${pass}@${host}/${db}?retryWrites=true&w=majority&appName=${app}`;
};

const connectDB = async () => {
  try {
    const uri = buildURI();
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
