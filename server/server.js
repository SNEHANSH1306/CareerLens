import 'dotenv/config'
import dns from 'dns'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'

// Some networks (college WiFi, certain ISPs) block the DNS "SRV" record lookups that
// mongodb+srv:// connection strings rely on. Forcing Google's DNS avoids that entirely.
dns.setServers(['8.8.8.8'])

import authRoutes from './routes/auth.js'
import profileRoutes from './routes/profile.js'
import applicationRoutes from './routes/applications.js'
import blindspotRoutes from './routes/blindspot.js'
import fakecheckRoutes from './routes/fakecheck.js'
import jobsRoutes from './routes/jobs.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/blindspot', blindspotRoutes)
app.use('/api/fakecheck', fakecheckRoutes)
app.use('/api/jobs', jobsRoutes)

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => console.log(`CareerLens API running on http://localhost:${PORT}`))
})
