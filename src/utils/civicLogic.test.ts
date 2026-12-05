import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSafeMailtoUrl,
  buildSafeTelUrl,
  calculateSlaDeadline,
  generateReferenceId,
  normalizeCivicAnalysis,
  parseSlaTimeline,
  sanitizePortalUrl,
  validateOnboardingInput,
} from './civicLogic';

test('validateOnboardingInput accepts valid Indian 10-digit and +91 phone numbers', () => {
  const r1 = validateOnboardingInput('Aarav Kulkarni', '9823045120');
  assert.equal(r1.valid, true);
  assert.equal(r1.normalizedPhone, '+91 98230 45120');

  const r2 = validateOnboardingInput('Priya Deshmukh', '+91 98230-45120');
  assert.equal(r2.valid, true);
  assert.equal(r2.normalizedPhone, '+91 98230 45120');
});

test('validateOnboardingInput rejects empty name and malformed phone numbers', () => {
  const empty = validateOnboardingInput('', '');
  assert.equal(empty.valid, false);
  assert.equal(empty.nameError, 'required');
  assert.equal(empty.phoneError, 'required');

  const badPhone = validateOnboardingInput('Rohan', '12345');
  assert.equal(badPhone.valid, false);
  assert.equal(badPhone.nameError, undefined);
  assert.equal(badPhone.phoneError, 'invalid_format');
});

test('parseSlaTimeline parses hours and working days across English, Marathi, and Hindi', () => {
  assert.deepEqual(parseSlaTimeline('48 Hours'), { amount: 48, unit: 'hours' });
  assert.deepEqual(parseSlaTimeline('15 Working Days'), {
    amount: 15,
    unit: 'working_days',
  });
  assert.deepEqual(parseSlaTimeline('48 तास'), { amount: 48, unit: 'hours' });
  assert.deepEqual(parseSlaTimeline('15 कार्यदिवस'), {
    amount: 15,
    unit: 'working_days',
  });
  assert.deepEqual(parseSlaTimeline('7 कार्य दिवस'), {
    amount: 7,
    unit: 'working_days',
  });
});

test('calculateSlaDeadline adds hours accurately and skips Sundays for working days', () => {
  // Friday Dec 4, 2026 at 10:00 AM UTC
  const start = new Date('2026-12-04T10:00:00Z');
  const plus48h = calculateSlaDeadline(start, { amount: 48, unit: 'hours' });
  assert.equal(plus48h.toISOString(), '2026-12-06T10:00:00.000Z');

  // 2 working days from Friday Dec 4: Saturday Dec 5 (1), skip Sunday Dec 6, Monday Dec 7 (2)
  const plus2Working = calculateSlaDeadline(start, {
    amount: 2,
    unit: 'working_days',
  });
  assert.equal(plus2Working.getUTCDate(), 7);
});

test('generateReferenceId produces category-prefixed formatted SamadhanSetu IDs', () => {
  const date = new Date(2026, 11, 4); // Dec 4, 2026
  assert.equal(
    generateReferenceId('municipal', date, 4821),
    'SS-PMC-20261204-4821'
  );
  assert.equal(
    generateReferenceId('revenue_certificate', date, 93),
    'SS-HAV-20261204-0093'
  );
  assert.equal(
    generateReferenceId('other_civic', date, 777),
    'SS-MHA-20261204-0777'
  );
});

test('safe URL builders block javascript/data schemes and unverified contacts', () => {
  assert.equal(sanitizePortalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizePortalUrl('data:text/html,hi'), null);
  assert.equal(sanitizePortalUrl('https://pmc.gov.in'), 'https://pmc.gov.in/');
  assert.equal(sanitizePortalUrl('pmc.gov.in'), 'https://pmc.gov.in/');

  assert.equal(buildSafeTelUrl('020-26871412'), 'tel:02026871412');
  assert.equal(buildSafeTelUrl('Verify at local Ward/Setu office'), null);

  const mailtoValid = buildSafeMailtoUrl(
    'hadapsarward@punecorporation.org',
    'Drainage Issue',
    'Hello Sir'
  );
  assert.equal(
    mailtoValid,
    'mailto:hadapsarward@punecorporation.org?subject=Drainage%20Issue&body=Hello%20Sir'
  );

  const mailtoUnverified = buildSafeMailtoUrl(
    'Verify at local Ward/Setu office',
    'Civic Query',
    'Details'
  );
  assert.equal(
    mailtoUnverified,
    'mailto:?subject=Civic%20Query&body=Details'
  );
});

test('normalizeCivicAnalysis sanitizes malicious URLs and guarantees fallback structures', () => {
  const normalized = normalizeCivicAnalysis({
    category: 'municipal',
    detectedIssueTitle: 'Waterlogging near Hadapsar',
    slaTimeline: '48 Hours',
    firstPointOfContact: {
      officerDesignation: 'Junior Engineer',
      wardOrOfficeName: 'PMC Hadapsar-Mundhwa Regional Ward Office',
      phoneNumber: '020-26871412',
      officialEmail: 'hadapsarward@punecorporation.org',
      portalUrl: 'javascript:alert(1)',
      officeHours: 'Mon-Fri 10am-5pm',
    },
  });

  assert.equal(
    normalized.firstPointOfContact.portalUrl,
    'https://aaplesarkar.mahaonline.gov.in'
  );
  assert.equal(normalized.slaHoursOrDays, 48);
  assert.equal(normalized.slaUnit, 'hours');
  assert.ok(normalized.roadmapSteps.length >= 4);
  assert.ok(normalized.requiredDocuments.length >= 1);
});
