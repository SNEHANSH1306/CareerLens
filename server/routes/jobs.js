import express from 'express'
import fetch from 'node-fetch'
import User from '../models/User.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

const LOGO_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4']

function guessCategory(title) {
  const t = title.toLowerCase()
  if (t.includes('frontend') || t.includes('react') || t.includes('ui')) return 'Frontend'
  if (t.includes('backend') || t.includes('node') || t.includes('java')) return 'Backend'
  if (t.includes('ml') || t.includes('machine learning') || t.includes('ai')) return 'AI/ML'
  if (t.includes('data scientist') || t.includes('data analyst')) return 'Data Science'
  if (t.includes('android') || t.includes('ios') || t.includes('flutter') || t.includes('mobile')) return 'Mobile'
  return 'Full Stack'
}

function guessType(title) {
  return title.toLowerCase().includes('intern') ? 'Internship' : 'Full-time'
}

function colorFor(company) {
  const index = (company || '').charCodeAt(0) % LOGO_COLORS.length
  return LOGO_COLORS[Math.max(index, 0)]
}

// Small bundled fallback so the feature still works before you get Adzuna API keys.
const fallbackJobsRaw = [
  { id: 'f1', title: 'Frontend Developer Intern', company: 'Razorpay', location: 'Bangalore, India', skills: ['React', 'JavaScript', 'CSS', 'Git'], salary: '₹25,000/month', description: 'Work on Razorpay\'s merchant dashboard, building reusable React components and improving performance.' },
  { id: 'f2', title: 'Full Stack Developer', company: 'Zepto', location: 'Mumbai, India', skills: ['Node.js', 'React', 'MongoDB', 'Docker'], salary: '₹8–12 LPA', description: 'Build and ship features across the Zepto ordering platform, from API to UI.' },
  { id: 'f3', title: 'Backend Developer Intern', company: 'CRED', location: 'Bangalore, India', skills: ['Node.js', 'PostgreSQL', 'REST APIs'], salary: '₹28,000/month', description: 'Help design and scale backend services powering CRED\'s rewards system.' },
  { id: 'f4', title: 'ML Engineer Intern', company: 'Sarvam AI', location: 'Bangalore, India', skills: ['Python', 'PyTorch', 'NLP'], salary: '₹30,000/month', description: 'Assist in training and evaluating language models for Indian languages.' },
  { id: 'f5', title: 'Data Science Intern', company: 'Swiggy', location: 'Bangalore, India', skills: ['Python', 'Pandas', 'SQL', 'Statistics'], salary: '₹22,000/month', description: 'Analyze delivery and ordering data to support demand forecasting models.' },
]

function shapeJob(raw, isFallback) {
  return {
    id: raw.id,
    title: raw.title,
    company: raw.company,
    location: raw.location || 'India',
    salary: raw.salary || 'Not specified',
    skills: raw.skills || [],
    description: raw.description || `${raw.title} role at ${raw.company}.`,
    url: raw.url || null,
    category: guessCategory(raw.title),
    type: guessType(raw.title),
    posted: isFallback ? 'Sample listing' : 'Recently posted',
    logo: (raw.company || '?')[0].toUpperCase(),
    logoColor: colorFor(raw.company),
    verified: Boolean(raw.url), // real API results carry a verifiable source link
  }
}

function computeMatch(jobSkills, userSkills) {
  if (!jobSkills?.length) return 50 // neutral score when we don't know the required skills (e.g. raw Adzuna results)
  const userSkillsLower = (userSkills || []).map(s => s.toLowerCase())
  const overlap = jobSkills.filter(s => userSkillsLower.includes(s.toLowerCase()))
  return Math.round((overlap.length / jobSkills.length) * 100)
}

// GET /api/jobs — fetch job listings and rank them by overlap with the user's skills
router.get('/', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId)
  const userSkills = user?.skills || []
  const { ADZUNA_APP_ID, ADZUNA_APP_KEY } = process.env

  let jobs = []
  let usingFallback = false

  if (ADZUNA_APP_ID && ADZUNA_APP_KEY) {
    try {
      const query = encodeURIComponent(user?.targetRole || 'developer intern')
      const url = `https://api.adzuna.com/v1/api/jobs/in/search/1?app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_APP_KEY}&results_per_page=15&what=${query}&content-type=application/json`
      const response = await fetch(url)
      const data = await response.json()

      jobs = (data.results || []).map(job => shapeJob({
        id: job.id,
        title: job.title,
        company: job.company?.display_name || 'Unknown',
        location: job.location?.display_name || '',
        skills: [], // Adzuna doesn't return a structured skills list — a known limitation worth mentioning in your report
        salary: job.salary_min ? `₹${Math.round(job.salary_min)} - ₹${Math.round(job.salary_max)}` : 'Not specified',
        description: job.description || '',
        url: job.redirect_url,
      }, false))

      if (jobs.length === 0) {
        jobs = fallbackJobsRaw.map(j => shapeJob(j, true))
        usingFallback = true
      }
    } catch (err) {
      console.error('Adzuna API error, falling back to sample jobs:', err.message)
      jobs = fallbackJobsRaw.map(j => shapeJob(j, true))
      usingFallback = true
    }
  } else {
    jobs = fallbackJobsRaw.map(j => shapeJob(j, true))
    usingFallback = true
  }

  const ranked = jobs
    .map(job => ({ ...job, match: computeMatch(job.skills, userSkills) }))
    .sort((a, b) => b.match - a.match)

  res.json(ranked)
})

export default router
