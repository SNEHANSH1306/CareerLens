// Required/preferred skills per target role.
// This is intentionally a simple, explainable lookup table rather than a "black box" ML model —
// easy to justify in a project report, and easy for your team to extend with more roles later.
export const jobRoleRequirements = {
  'Frontend Developer': {
    required: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
    preferred: ['TypeScript', 'Redux', 'Next.js', 'Tailwind CSS', 'Webpack'],
    soft: ['Communication', 'Teamwork', 'Problem Solving'],
  },
  'ML Engineer': {
    required: ['Python', 'PyTorch', 'Scikit-learn', 'Pandas', 'SQL'],
    preferred: ['TensorFlow', 'NLP', 'Computer Vision', 'AWS', 'Docker'],
    soft: ['Research Mindset', 'Data Intuition', 'Communication'],
  },
  'Full Stack Developer': {
    required: ['React', 'Node.js', 'MongoDB', 'Git', 'REST APIs'],
    preferred: ['Docker', 'TypeScript', 'PostgreSQL', 'AWS', 'Redis'],
    soft: ['Problem Solving', 'Teamwork', 'Communication'],
  },
  'Data Scientist': {
    required: ['Python', 'Pandas', 'SQL', 'Statistics', 'Scikit-learn'],
    preferred: ['Tableau', 'Power BI', 'Spark', 'R', 'Machine Learning'],
    soft: ['Analytical Thinking', 'Communication', 'Business Acumen'],
  },
  'Backend Developer': {
    required: ['Node.js', 'PostgreSQL', 'REST APIs', 'Git', 'Docker'],
    preferred: ['Redis', 'Kubernetes', 'AWS', 'Java', 'Spring Boot'],
    soft: ['System Design', 'Problem Solving', 'Communication'],
  },
}
