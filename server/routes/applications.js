import express from 'express'
import Application from '../models/Application.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

// Every route below requires a logged-in user, and only ever touches THEIR OWN applications.
router.use(requireAuth)

// GET /api/applications — list all applications for the logged-in user
router.get('/', async (req, res) => {
  const apps = await Application.find({ user: req.userId }).sort({ createdAt: -1 })
  res.json(apps)
})

// POST /api/applications — create a new application
router.post('/', async (req, res) => {
  const { company, role, status, appliedDate, deadline, location, salary, notes, nextStep, logo, logoColor } = req.body

  if (!company || !role) {
    return res.status(400).json({ message: 'Company and role are required.' })
  }

  const app = await Application.create({
    user: req.userId,
    company,
    role,
    status: status || 'Applied',
    appliedDate: appliedDate || '',
    deadline: deadline || '',
    location: location || '',
    salary: salary || '',
    notes: notes || '',
    nextStep: nextStep || '',
    logo: logo || company[0].toUpperCase(),
    logoColor: logoColor || '#3B82F6',
  })

  res.status(201).json(app)
})

// PUT /api/applications/:id — update one application (e.g. move status to "Interview")
router.put('/:id', async (req, res) => {
  const app = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.userId }, // ensures a user can only edit their own data
    req.body,
    { new: true }
  )
  if (!app) return res.status(404).json({ message: 'Application not found.' })
  res.json(app)
})

// DELETE /api/applications/:id
router.delete('/:id', async (req, res) => {
  const app = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId })
  if (!app) return res.status(404).json({ message: 'Application not found.' })
  res.json({ message: 'Deleted.' })
})

export default router
