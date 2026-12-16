const COLUMNS = [
  'application_id', 'student_name', 'student_email', 'opportunity_title',
  'company', 'status', 'applied_at', 'cover_note'
];

function safeCsvValue(value) {
  const text = value == null ? '' : String(value);
  // Neutralize spreadsheet formulas in untrusted values before quoting.
  const safe = /^[=+@-]/.test(text) || /^[\\t\\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function applicationsToCsv(rows) {
  const header = COLUMNS.map(safeCsvValue).join(',');
  const records = rows.map(row => [
    row.id, row.student_name, row.email, row.title,
    row.company, row.status, row.applied_at, row.cover_note
  ].map(safeCsvValue).join(','));
  return [header, ...records].join('\\r\\n') + '\\r\\n';
}

module.exports = { COLUMNS, safeCsvValue, applicationsToCsv };
