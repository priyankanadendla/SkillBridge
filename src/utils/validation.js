const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

function validateRegistrationInput(body = {}) {
  const value = {
    name: String(body.name || '').trim(),
    email: String(body.email || '').trim().toLowerCase(),
    password: String(body.password || ''),
    department: String(body.department || '').trim(),
    graduationYear: Number(body.graduationYear || 2027),
    skills: String(body.skills || '').trim()
  };
  if (value.name.length < 2 || value.name.length > 80) return { error: 'Name must be between 2 and 80 characters.' };
  if (!EMAIL_PATTERN.test(value.email) || value.email.length > 254) return { error: 'Enter a valid email address.' };
  if (value.password.length < 8 || value.password.length > 128) return { error: 'Password must be between 8 and 128 characters.' };
  if (value.department.length > 80) return { error: 'Department must be 80 characters or fewer.' };
  if (!Number.isInteger(value.graduationYear) || value.graduationYear < 2000 || value.graduationYear > 2100) return { error: 'Graduation year must be between 2000 and 2100.' };
  if (value.skills.length > 500) return { error: 'Skills must be 500 characters or fewer.' };
  return { value };
}

function validateProfileInput(body = {}) {
  const value = {
    name: String(body.name || '').trim(),
    department: String(body.department || '').trim(),
    graduationYear: Number(body.graduationYear || 2027),
    skills: String(body.skills || '').trim()
  };
  if (value.name.length < 2 || value.name.length > 80) return { error: 'Name must be between 2 and 80 characters.' };
  if (value.department.length > 80) return { error: 'Department must be 80 characters or fewer.' };
  if (!Number.isInteger(value.graduationYear) || value.graduationYear < 2000 || value.graduationYear > 2100) return { error: 'Graduation year must be between 2000 and 2100.' };
  if (value.skills.length > 500) return { error: 'Skills must be 500 characters or fewer.' };
  return { value };
}

module.exports = { validateRegistrationInput, validateProfileInput };
