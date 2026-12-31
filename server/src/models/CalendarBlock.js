const mongoose = require('mongoose');

const calendarBlockSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    monthDay: {
      type: String,
      required: true,
      match: /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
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

module.exports = mongoose.model('CalendarBlock', calendarBlockSchema);
