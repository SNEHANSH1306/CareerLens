import express from 'express'
import User from '../models/User.js'
import { requireAuth } from '../middleware/auth.js'
import { jobRoleRequirements } from '../utils/roleRequirements.js'

const router = express.Router()

// GET /api/blindspot — analyze gaps between the logged-in user's skills and their target role
router.get('/', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId)
  if (!user) return res.status(404).json({ message: 'User not found.' })

  const targetRole = user.targetRole
  const requirements = jobRoleRequirements[targetRole]

  if (!requirements) {
    return res.json({
      targetRole: targetRole || null,
      message: 'Set a target role on your profile (one of: ' + Object.keys(jobRoleRequirements).join(', ') + ') to see your skill gap analysis.',
      matched: [],
      missingRequired: [],
      missingPreferred: [],
      matchPercent: 0,
    })
  }

  const userSkills = (user.skills || []).map(s => s.toLowerCase())

  const matched = requirements.required.filter(s => userSkills.includes(s.toLowerCase()))
  const missingRequired = requirements.required.filter(s => !userSkills.includes(s.toLowerCase()))
  const missingPreferred = requirements.preferred.filter(s => !userSkills.includes(s.toLowerCase()))

  const matchPercent = Math.round((matched.length / requirements.required.length) * 100)

  res.json({
    targetRole,
    matched,
    missingRequired,
    missingPreferred,
    softSkillsToHighlight: requirements.soft,
    matchPercent,
  })
})

export default router
