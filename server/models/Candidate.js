const { Schema, model } = require('mongoose');

const STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

const candidateSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    phone: { type: String, trim: true },
    job: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    stage: { type: String, enum: STAGES, default: 'Applied' },
    notes: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

// The same person cannot be added twice to one job
candidateSchema.index({ email: 1, job: 1 }, { unique: true });

module.exports = model('Candidate', candidateSchema);
