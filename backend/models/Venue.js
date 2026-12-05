const mongoose = require('mongoose');

const venueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Venue name is required'],
      unique: true,
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Venue location is required'],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Venue capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    sportCompatibility: [
      {
        type: String,
        trim: true,
      },
    ],
    facilities: [
      {
        type: String,
        trim: true,
      },
    ],
    availabilityStatus: {
      type: String,
      enum: ['available', 'maintenance', 'unavailable'],
      default: 'available',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

venueSchema.index({ availabilityStatus: 1 });

module.exports = mongoose.model('Venue', venueSchema);
