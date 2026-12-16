const PROFILE_FIELDS = [
  { key: 'name', label: 'Full name', weight: 25 },
  { key: 'department', label: 'Department', weight: 15 },
  { key: 'graduation_year', label: 'Graduation year', weight: 15 },
  { key: 'skills', label: 'Skills', weight: 30 },
  { key: 'email', label: 'Email address', weight: 15 }
];

function calculateProfileCompletion(profile = {}) {
  const completed = PROFILE_FIELDS.filter(field => {
    const value = profile[field.key];
    return value !== null && value !== undefined && String(value).trim() !== '';
  });
  const missingFields = PROFILE_FIELDS.filter(field => !completed.includes(field)).map(field => field.label);
  return {
    percentage: completed.reduce((total, field) => total + field.weight, 0),
    completedFields: completed.map(field => field.label),
    missingFields,
    isComplete: missingFields.length === 0
  };
}

module.exports = { PROFILE_FIELDS, calculateProfileCompletion };
