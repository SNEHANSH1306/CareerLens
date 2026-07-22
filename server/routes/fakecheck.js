import express from 'express'
import { requireAuth } from '../middleware/auth.js'
import { scoreInternship } from '../utils/fakeCheckRules.js'

const router = express.Router()

// POST /api/fakecheck
// Body: { title, company, description, salary, contact }
// All fields are free text — matches the form on the Fake Internship Checker page.
router.post('/', requireAuth, (req, res) => {
  const result = scoreInternship(req.body || {})
  res.json(result)
})

export default router
