require('dotenv').config();
const mongoose = require('mongoose');

const user = encodeURIComponent(process.env.MONGODB_USER);
const pass = encodeURIComponent(process.env.MONGODB_PASS);
const host = process.env.MONGODB_HOST;
const db   = process.env.MONGODB_DB;
const app  = process.env.MONGODB_APP;

const uri = `mongodb+srv://${user}:${pass}@${host}/${db}?retryWrites=true&w=majority&appName=${app}`;
console.log('Testing URI:', uri.substring(0, 55) + '...');

mongoose.connect(uri)
  .then(() => { console.log('✅ SUCCESS: Atlas connected!'); process.exit(0); })
  .catch(e => { console.log('❌ FAIL:', e.message); process.exit(1); });
