// Single source of truth lives in src/data/education.json
import educationData from '../data/education.json'
import profileData from '../data/profile.json'

export const education = educationData.map((entry) =>
  entry.syncWithProfileCgpa && profileData.cgpa
    ? { ...entry, score: `${profileData.cgpa} CGPA` }
    : entry
)
