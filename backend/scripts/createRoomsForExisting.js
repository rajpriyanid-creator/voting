// One-time script to create discussion rooms for existing announced/active elections
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Election = require('../models/Election');
const { createRoomForElection } = require('../services/discussionService');

async function run() {
  await connectDB();
  const elections = await Election.find({ status: { $in: ['announced', 'active', 'completed'] } });
  console.log(`Found ${elections.length} elections that need discussion rooms.`);
  
  for (const e of elections) {
    if (!e.discussionRoom) {
      const room = await createRoomForElection(e);
      console.log(`✅ Created room for "${e.title}" → ${room._id}`);
    } else {
      console.log(`⏭️ Room already exists for "${e.title}"`);
    }
  }
  
  console.log('Done!');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
