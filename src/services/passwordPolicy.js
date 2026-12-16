function checkPasswordPolicy(value, options = {}) {
  const password = String(value ?? "");
  const minLength = Number.isInteger(options.minLength) ? options.minLength : 10;
  const maxLength = Number.isInteger(options.maxLength) ? options.maxLength : 128;
  const requireNumber = options.requireNumber !== false;
  const requireSymbol = options.requireSymbol === true;
  const errors = [];
  if (password.length < minLength) errors.push("TOO_SHORT");
  if (password.length > maxLength) errors.push("TOO_LONG");
  if (!/[a-z]/.test(password)) errors.push("LOWERCASE_REQUIRED");
  if (!/[A-Z]/.test(password)) errors.push("UPPERCASE_REQUIRED");
  if (requireNumber && !/\d/.test(password)) errors.push("NUMBER_REQUIRED");
  if (requireSymbol && !/[^A-Za-z0-9]/.test(password)) errors.push("SYMBOL_REQUIRED");
  if (options.disallowCommon && /^(password|password123|qwerty|12345678)$/i.test(password)) errors.push("COMMON_PASSWORD");
  return { valid: errors.length === 0, errors, length: password.length,
    strength: errors.length === 0 ? "strong" : password.length >= minLength ? "moderate" : "weak" };
}
module.exports = { checkPasswordPolicy };
