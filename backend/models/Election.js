const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  party: { type: String, trim: true, default: 'Independent' },
  description: { type: String, trim: true },
  imageUrl: { type: String },
  voteCount: { type: Number, default: 0 },
});

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    announcementDate: {
      type: Date,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    eligibilityCriteria: {
      type: String,
      trim: true,
      default: 'All registered voters are eligible.',
    },
    constituency: {
      type: String,
      trim: true,
      default: 'All',
    },
    candidates: {
      type: [candidateSchema],
      validate: {
        validator: (v) => v.length >= 2,
        message: 'An election must have at least 2 candidates.',
      },
    },
    status: {
      type: String,
      enum: ['draft', 'announced', 'active', 'completed', 'cancelled', 'archived'],
      default: 'draft',
    },
    discussionRoom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DiscussionRoom',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    totalVotes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-update status based on dates
electionSchema.methods.computeStatus = function () {
  const now = new Date();
  if (this.status === 'cancelled') return 'cancelled';
  if (now < this.announcementDate) return 'draft';
  if (now >= this.announcementDate && now < this.startDate) return 'announced';
  if (now >= this.startDate && now <= this.endDate) return 'active';
  if (now > this.endDate) return 'completed';
  return this.status;
};

module.exports = mongoose.model('Election', electionSchema);
