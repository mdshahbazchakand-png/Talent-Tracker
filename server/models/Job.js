const { Schema, model } = require('mongoose');

const jobSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    status: { type: String, enum: ['Open', 'Closed'], default: 'Open' },
  },
  { timestamps: true }
);

module.exports = model('Job', jobSchema);
