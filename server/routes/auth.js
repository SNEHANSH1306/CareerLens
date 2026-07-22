import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const router = express.Router()

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

// POST /api/auth/signup
// Creates the user AND saves their profile form (college, branch, year, skills, targetRole) in one step.
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, college, branch, year, targetRole, skills, resumeLink } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' })
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: passwordHash,
      college: college || '',
      branch: branch || '',
      year: year || '',
      targetRole: targetRole || '',
      skills: Array.isArray(skills) ? skills : [],
      resumeLink: resumeLink || '',
    })

    const token = signToken(user._id)
    res.status(201).json({ token, user })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Something went wrong while creating your account.' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const token = signToken(user._id)
    res.json({ token, user })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Something went wrong while logging in.' })
  }
})

export default router
