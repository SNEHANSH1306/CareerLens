import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // stored as a bcrypt hash, never plain text

    // Profile fields collected on signup — this is the "form about the user".
    college: { type: String, default: '' },
    branch: { type: String, default: '' },
    year: { type: String, default: '' }, // e.g. "1st Year", "2nd Year"
    targetRole: { type: String, default: '' }, // e.g. "Frontend Developer"
    skills: { type: [String], default: [] },
    resumeLink: { type: String, default: '' },
  },
  { timestamps: true }
)

// Never send the password hash back in API responses
userSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  return obj
}

export default mongoose.model('User', userSchema)
