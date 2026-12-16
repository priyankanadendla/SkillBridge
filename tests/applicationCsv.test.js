const test = require('node:test');
const assert = require('node:assert/strict');
const { safeCsvValue, applicationsToCsv } = require('../src/services/applicationCsv');

test('safeCsvValue quotes commas and doubles embedded quotes', () => {
  assert.equal(safeCsvValue('Acme, "Labs"'), '"Acme, ""Labs"""');
});

test('safeCsvValue neutralizes spreadsheet formula prefixes', () => {
  assert.equal(safeCsvValue('=HYPERLINK("https://bad.example")'), '"\'=HYPERLINK(""https://bad.example"")"');
  assert.equal(safeCsvValue('-1+2'), '"\'-1+2"');
});

test('applicationsToCsv emits a stable header and escaped rows', () => {
  const csv = applicationsToCsv([{ id: 4, student_name: 'Asha', email: 'asha@example.com', title: 'Java Dev', company: 'NexaSoft', status: 'Applied', applied_at: '2026-12-16', cover_note: 'Hello, team' }]);
  assert.match(csv, /^"application_id","student_name"/);
  assert.match(csv, /"Hello, team"\r\n$/);
});
