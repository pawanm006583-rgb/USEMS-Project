const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: [140, 'Event name cannot exceed 140 characters'],
    },
    sportCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SportCategory',
      required: [true, 'Sport category is required'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    eventType: {
      type: String,
      enum: ['individual', 'team'],
      required: [true, 'Event type is required'],
    },
    registrationStartDate: {
      type: Date,
      required: [true, 'Registration start date is required'],
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required'],
    },
    eventStartDate: {
      type: Date,
      required: [true, 'Event start date is required'],
    },
    eventEndDate: {
      type: Date,
      required: [true, 'Event end date is required'],
    },
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Venue',
      required: [true, 'Venue is required'],
    },
    maxParticipants: {
      type: Number,
      required: [true, 'Maximum participants is required'],
      min: [2, 'Maximum participants must be at least 2'],
    },
    eligibilityCriteria: {
      type: String,
      default: 'Open to all enrolled university students with valid student ID.',
      trim: true,
    },
    rules: {
      type: String,
      default: 'Standard inter-university tournament rules apply.',
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
      default: 'draft',
    },
    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, eventStartDate: 1 });
eventSchema.index({ sportCategory: 1, eventType: 1 });
eventSchema.index({ coordinator: 1 });
eventSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Event', eventSchema);
