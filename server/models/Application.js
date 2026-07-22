import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    status: {
      type: String,
      enum: ['Applied', 'Interview', 'Offered', 'Rejected'],
      default: 'Applied',
    },
    appliedDate: { type: String, default: '' },
    deadline: { type: String, default: '' },
    location: { type: String, default: '' },
    salary: { type: String, default: '' },
    notes: { type: String, default: '' },
    nextStep: { type: String, default: '' },
    logo: { type: String, default: '' },
    logoColor: { type: String, default: '#3B82F6' },
  },
  { timestamps: true }
)

export default mongoose.model('Application', applicationSchema)
