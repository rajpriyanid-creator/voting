const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    voter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    election: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    votedAt: {
      type: Date,
      default: Date.now,
    },
    // IP for audit (optional, not exposed in API)
    ipAddress: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index: one vote per voter per election
voteSchema.index({ voter: 1, election: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
