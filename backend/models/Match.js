const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Match title is required'],
      trim: true,
    },
    sportCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SportCategory',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    participantType: {
      type: String,
      enum: ['team', 'individual'],
      default: 'team',
    },
    teamA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    teamB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    playerA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    playerB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Venue',
      required: true,
    },
    matchDate: {
      type: Date,
      required: [true, 'Match date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['scheduled', 'ongoing', 'completed', 'postponed', 'cancelled'],
      default: 'scheduled',
    },
    scoreA: {
      type: Number,
      default: 0,
    },
    scoreB: {
      type: Number,
      default: 0,
    },
    scoreDetails: {
      type: String,
      trim: true,
      default: '',
    },
    winnerSide: {
      type: String,
      enum: ['A', 'B', 'draw', 'none'],
      default: 'none',
    },
    winnerName: {
      type: String,
      trim: true,
      default: '',
    },
    resultSummary: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

matchSchema.index({ venue: 1, matchDate: 1 });
matchSchema.index({ event: 1, status: 1 });
matchSchema.index({ coordinator: 1, matchDate: 1 });

module.exports = mongoose.model('Match', matchSchema);
