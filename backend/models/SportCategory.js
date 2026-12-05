const mongoose = require('mongoose');

const sportCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sport category name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    scoringType: {
      type: String,
      enum: ['points', 'goals', 'sets', 'runs_wickets', 'time_distance', 'win_loss'],
      default: 'points',
    },
    minTeamSize: {
      type: Number,
      default: 1,
      min: 1,
    },
    maxTeamSize: {
      type: Number,
      default: 15,
      min: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SportCategory', sportCategorySchema);
