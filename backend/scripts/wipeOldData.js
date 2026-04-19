// Wipe old elections and all related data (keeps admin user)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

async function run() {
  await connectDB();
  const db = mongoose.connection.db;

  // Delete all elections, votes, discussion rooms, posts, comments, messages, reports, mod actions
  const collections = ['elections', 'votes', 'discussionrooms', 'posts', 'comments', 'messages', 'reports', 'moderationactions', 'electionrequests', 'notifications'];
  
  for (const name of collections) {
    try {
      const result = await db.collection(name).deleteMany({});
      console.log(`🗑️  ${name}: deleted ${result.deletedCount} docs`);
    } catch (e) {
      console.log(`⏭️  ${name}: collection not found or empty`);
    }
  }

  // Delete all non-admin users (so voters can re-register with new XML)
  const userResult = await db.collection('users').deleteMany({ role: { $ne: 'admin' } });
  console.log(`🗑️  users (non-admin): deleted ${userResult.deletedCount} docs`);

  console.log('\n✅ All old data wiped. Admin account preserved.');
  console.log('   Voters can now re-register with the updated Tamil Nadu XML.');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
