// Rule-based red-flag scoring for the Fake Internship Checker.
// Takes the raw form fields the user types in (title, company, salary, contact, description)
// and looks for known scam patterns using keyword/regex checks. This is a transparent,
// explainable heuristic (good to show in a viva) rather than a trained ML model.

const FEE_KEYWORDS = ['registration fee', 'security deposit', 'processing fee', 'training fee', 'refundable deposit', 'pay ₹', 'pay rs', 'deposit of', 'one-time fee', 'activation fee']
const INSTANT_OFFER_KEYWORDS = ['no interview', 'instant offer', 'immediate joining', 'without interview', 'guaranteed selection', 'guaranteed job', '100% placement']
const INFORMAL_CONTACT_KEYWORDS = ['whatsapp', 'telegram', 'personal number', 'call only']
const VAGUE_KEYWORDS = ['work from home', 'earn money', 'earn ₹', 'earn rs', 'part time job', 'no experience needed', 'simple task', 'data entry work']
const CONCRETE_KEYWORDS = ['develop', 'design', 'build', 'implement', 'analyze', 'collaborate', 'research', 'debug', 'test', 'maintain', 'responsible for', 'assist in', 'contribute to']

function lower(str) {
  return (str || '').toLowerCase()
}

function containsAny(text, keywords) {
  return keywords.some((k) => text.includes(k))
}

// Looks for suspiciously high daily/weekly pay, a classic scam pattern
// (e.g. "₹5000/day", "earn 50000 per week").
function hasUnrealisticSalary(salaryText, descriptionText) {
  const text = `${salaryText} ${descriptionText}`.toLowerCase()
  const perDayMatch = text.match(/(?:₹|rs\.?)\s?(\d[\d,]*)\s*\/?\s*(?:per\s*)?day/)
  if (perDayMatch) {
    const amount = parseInt(perDayMatch[1].replace(/,/g, ''), 10)
    if (amount >= 1000) return true
  }
  const perWeekMatch = text.match(/(?:₹|rs\.?)\s?(\d[\d,]*)\s*\/?\s*(?:per\s*)?week/)
  if (perWeekMatch) {
    const amount = parseInt(perWeekMatch[1].replace(/,/g, ''), 10)
    if (amount >= 15000) return true
  }
  if (text.includes('commission') && !text.includes('base') && !text.includes('stipend')) return true
  return false
}

export function scoreInternship({ title = '', company = '', description = '', salary = '', contact = '' }) {
  const titleL = lower(title)
  const descL = lower(description)
  const salaryL = lower(salary)
  const contactL = lower(contact)
  const combined = `${titleL} ${descL} ${salaryL}`

  const flags = []
  let score = 0

  if (containsAny(combined, FEE_KEYWORDS)) {
    flags.push({ label: 'Mentions an upfront fee or deposit — legitimate internships never charge you to work', severity: 'high' })
    score += 30
  }

  if (hasUnrealisticSalary(salaryL, descL)) {
    flags.push({ label: 'Pay seems unrealistically high for the role described', severity: 'high' })
    score += 25
  }

  if (containsAny(combined, INSTANT_OFFER_KEYWORDS)) {
    flags.push({ label: 'Promises an instant offer or guaranteed selection with no real interview process', severity: 'high' })
    score += 20
  }

  if (containsAny(contactL, INFORMAL_CONTACT_KEYWORDS) || (contactL && !contactL.includes('email') && !contactL.includes('portal') && !contactL.includes('@'))) {
    flags.push({ label: 'Contact is informal (WhatsApp/personal number) instead of an official company channel', severity: 'medium' })
    score += 15
  }

  if (!company.trim()) {
    flags.push({ label: 'No company name provided — can\'t verify who is actually hiring', severity: 'medium' })
    score += 15
  }

  const isVague = containsAny(combined, VAGUE_KEYWORDS) || (descL.length > 0 && descL.length < 60 && !containsAny(descL, CONCRETE_KEYWORDS))
  if (isVague) {
    flags.push({ label: 'Description is vague, with no specific skills or day-to-day responsibilities listed', severity: 'medium' })
    score += 15
  }

  const riskScore = Math.min(100, score)

  let verdict = 'LIKELY SAFE'
  if (riskScore >= 60) verdict = 'FAKE'
  else if (riskScore >= 35) verdict = 'SUSPICIOUS'
  else if (riskScore >= 15) verdict = 'REVIEW'

  return { score: riskScore, verdict, flags }
}
