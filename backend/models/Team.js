const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      maxlength: [80, 'Team name cannot exceed 80 characters'],
    },
    sportCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SportCategory',
      required: [true, 'Sport category is required'],
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Team captain is required'],
    },
    maxSize: {
      type: Number,
      required: [true, 'Maximum team size is required'],
      min: [2, 'Team size must be at least 2'],
      max: [30, 'Team size cannot exceed 30'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

teamSchema.index({ name: 1, sportCategory: 1 }, { unique: true });
teamSchema.index({ captain: 1 });

module.exports = mongoose.model('Team', teamSchema);
