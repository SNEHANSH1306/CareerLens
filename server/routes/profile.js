import express from 'express'
import User from '../models/User.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

// GET /api/profile — return the logged-in user's own profile
router.get('/', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId)
  if (!user) return res.status(404).json({ message: 'User not found.' })
  res.json(user)
})

// PUT /api/profile — update profile fields (used by the Blind Spot Detector page, etc.)
router.put('/', requireAuth, async (req, res) => {
  const { name, college, branch, year, targetRole, skills, resumeLink } = req.body

  const updates = {}
  if (name !== undefined) updates.name = name
  if (college !== undefined) updates.college = college
  if (branch !== undefined) updates.branch = branch
  if (year !== undefined) updates.year = year
  if (targetRole !== undefined) updates.targetRole = targetRole
  if (skills !== undefined) updates.skills = skills
  if (resumeLink !== undefined) updates.resumeLink = resumeLink

  const user = await User.findByIdAndUpdate(req.userId, updates, { new: true })
  if (!user) return res.status(404).json({ message: 'User not found.' })
  res.json(user)
})

export default router
