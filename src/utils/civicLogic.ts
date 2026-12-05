import type {
  CivicAnalysisResult,
  LanguageCode,
} from '../types/civic';

export interface OnboardingValidationResult {
  valid: boolean;
  nameError?: 'required' | 'too_short';
  phoneError?: 'required' | 'invalid_format';
  normalizedPhone: string;
}

export function validateOnboardingInput(
  rawName: string,
  rawPhone: string
): OnboardingValidationResult {
  const name = rawName.trim();
  const digits = rawPhone.replace(/\D/g, '');

  let nameError: OnboardingValidationResult['nameError'];
  if (!name) {
    nameError = 'required';
  } else if (name.length < 2) {
    nameError = 'too_short';
  }

  let phoneError: OnboardingValidationResult['phoneError'];
  let normalizedDigits = digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    normalizedDigits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    normalizedDigits = digits.slice(1);
  }

  if (!rawPhone.trim()) {
    phoneError = 'required';
  } else if (!/^[6-9]\d{9}$/.test(normalizedDigits)) {
    phoneError = 'invalid_format';
  }

  const formattedPhone =
    !phoneError && normalizedDigits.length === 10
      ? `+91 ${normalizedDigits.slice(0, 5)} ${normalizedDigits.slice(5)}`
      : rawPhone.trim();

  return {
    valid: !nameError && !phoneError,
    nameError,
    phoneError,
    normalizedPhone: formattedPhone,
  };
}

export interface ParsedSla {
  amount: number;
  unit: 'hours' | 'working_days' | 'days';
}

export function parseSlaTimeline(
  slaText: string,
  fallbackAmount?: number,
  fallbackUnit?: 'hours' | 'working_days' | 'days'
): ParsedSla {
  if (
    typeof fallbackAmount === 'number' &&
    Number.isFinite(fallbackAmount) &&
    fallbackAmount > 0 &&
    fallbackUnit
  ) {
    return { amount: Math.round(fallbackAmount), unit: fallbackUnit };
  }

  const normalized = slaText.toLowerCase();
  const numMatch = normalized.match(/(\d+)/);
  const amount = numMatch ? Math.max(1, parseInt(numMatch[1], 10)) : 7;

  if (
    normalized.includes('hour') ||
    normalized.includes('hr') ||
    normalized.includes('तास') ||
    normalized.includes('घंट')
  ) {
    return { amount, unit: 'hours' };
  }

  if (
    normalized.includes('working') ||
    normalized.includes('business') ||
    normalized.includes('कार्यदिवस') ||
    normalized.includes('कार्य दिवस') ||
    normalized.includes('कामाचे दिवस')
  ) {
    return { amount, unit: 'working_days' };
  }

  return { amount, unit: 'days' };
}

export function calculateSlaDeadline(
  submittedAt: Date,
  sla: ParsedSla
): Date {
  const result = new Date(submittedAt.getTime());

  if (sla.unit === 'hours') {
    result.setHours(result.getHours() + sla.amount);
    return result;
  }

  if (sla.unit === 'working_days') {
    let added = 0;
    while (added < sla.amount) {
      result.setDate(result.getDate() + 1);
      // Skip Sundays (0) for Maharashtra government working days
      if (result.getDay() !== 0) {
        added += 1;
      }
    }
    return result;
  }

  result.setDate(result.getDate() + sla.amount);
  return result;
}

export function formatDeadlineDate(
  deadline: Date,
  unit: 'hours' | 'working_days' | 'days',
  language: LanguageCode
): string {
  const localeMap: Record<LanguageCode, string> = {
    en: 'en-IN',
    mr: 'mr-IN',
    hi: 'hi-IN',
  };
  const locale = localeMap[language] ?? 'en-IN';

  if (unit === 'hours') {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(deadline);
  }

  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(deadline);
}

export function generateReferenceId(
  category: CivicAnalysisResult['category'],
  date: Date = new Date(),
  randomSuffix?: number
): string {
  const prefixMap: Record<CivicAnalysisResult['category'], string> = {
    municipal: 'PMC',
    revenue_certificate: 'HAV',
    other_civic: 'MHA',
  };
  const prefix = prefixMap[category] ?? 'MHA';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const suffix =
    typeof randomSuffix === 'number'
      ? String(Math.abs(Math.floor(randomSuffix)) % 10000).padStart(4, '0')
      : String(Math.floor(1000 + Math.random() * 9000));
  return `SS-${prefix}-${y}${m}${d}-${suffix}`;
}

export function isVerifiedContactValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return !(
    lower.includes('verify') ||
    lower.includes('तपासा') ||
    lower.includes('सत्यापित') ||
    lower.includes('नॉट उपलब्ध') ||
    lower.includes('not available') ||
    lower === 'n/a'
  );
}

export function sanitizePortalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || !isVerifiedContactValue(trimmed)) {
    return null;
  }
  try {
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function buildSafeTelUrl(rawPhone: string): string | null {
  if (!isVerifiedContactValue(rawPhone)) {
    return null;
  }
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  if (cleaned.length < 7) {
    return null;
  }
  return `tel:${cleaned}`;
}

export function buildSafeMailtoUrl(
  rawEmail: string,
  subject: string,
  body: string
): string {
  const trimmedEmail = rawEmail.trim();
  const hasValidEmail =
    isVerifiedContactValue(trimmedEmail) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
  const recipient = hasValidEmail ? trimmedEmail : '';
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `mailto:${recipient}?${query}`;
}

export function normalizeCivicAnalysis(
  raw: Partial<CivicAnalysisResult>
): CivicAnalysisResult {
  const category: CivicAnalysisResult['category'] =
    raw.category === 'municipal' ||
    raw.category === 'revenue_certificate' ||
    raw.category === 'other_civic'
      ? raw.category
      : 'other_civic';

  const slaTimeline = raw.slaTimeline?.trim() || '7 Working Days';
  const parsedSla = parseSlaTimeline(
    slaTimeline,
    raw.slaHoursOrDays,
    raw.slaUnit
  );

  const roadmapSteps =
    Array.isArray(raw.roadmapSteps) && raw.roadmapSteps.length > 0
      ? raw.roadmapSteps.slice(0, 6).map((step, idx) => ({
          stepNumber: idx + 1,
          title: step.title?.trim() || `Step ${idx + 1}`,
          description: step.description?.trim() || '',
        }))
      : [
          {
            stepNumber: 1,
            title: 'Document & Evidence Check',
            description: 'Collect supporting photos, ID proof, and location details.',
          },
          {
            stepNumber: 2,
            title: 'Approach First Point of Contact',
            description: 'Submit the formal complaint or application to the designated officer.',
          },
          {
            stepNumber: 3,
            title: 'Track Within SLA',
            description: 'Save your Reference ID and monitor progress within the Citizen Charter timeline.',
          },
          {
            stepNumber: 4,
            title: 'Escalate if Delayed',
            description: 'Appeal to the First Appellate Authority if the SLA deadline is missed.',
          },
        ];

  const requiredDocuments =
    Array.isArray(raw.requiredDocuments) && raw.requiredDocuments.length > 0
      ? raw.requiredDocuments.map((d) => String(d).trim()).filter(Boolean)
      : ['Valid Government Photo ID', 'Exact Location / Address Proof'];

  const escalationLadder =
    Array.isArray(raw.escalationLadder) && raw.escalationLadder.length > 0
      ? raw.escalationLadder.slice(0, 4).map((tier, idx) => ({
          level: tier.level?.trim() || `Level ${idx + 1}`,
          designation: tier.designation?.trim() || 'Designated Officer',
          office: tier.office?.trim() || 'Local Ward / Tehsil Office',
          whenToApproach: tier.whenToApproach?.trim() || 'If unresolved within SLA',
        }))
      : [
          {
            level: 'First Point of Contact',
            designation: 'Designated Officer',
            office: 'Local Ward / Setu Office',
            whenToApproach: 'Day 0 — Initial Submission',
          },
        ];

  const fpoc = raw.firstPointOfContact ?? {
    officerDesignation: 'Designated Civic Officer',
    wardOrOfficeName: 'Verify at local Ward/Setu office',
    phoneNumber: 'Verify at local Ward/Setu office',
    officialEmail: 'Verify at local Ward/Setu office',
    portalUrl: 'https://aaplesarkar.mahaonline.gov.in',
    officeHours: 'Mon–Fri, 10:00 AM – 5:30 PM',
  };

  return {
    category,
    detectedIssueTitle: raw.detectedIssueTitle?.trim() || 'Civic Service Request',
    issueSummary: raw.issueSummary?.trim() || '',
    responsibleAuthority:
      raw.responsibleAuthority?.trim() || 'Maharashtra Citizen Charter Office',
    wardOrTaluka: raw.wardOrTaluka?.trim() || 'Pune District',
    department: raw.department?.trim() || 'Public Grievance Cell',
    specificService: raw.specificService?.trim() || 'Citizen Service Resolution',
    slaTimeline,
    slaHoursOrDays: parsedSla.amount,
    slaUnit: parsedSla.unit,
    citizenCharterReference:
      raw.citizenCharterReference?.trim() ||
      'Maharashtra Right to Public Services Act, 2015',
    roadmapSteps,
    requiredDocuments,
    escalationLadder,
    firstPointOfContact: {
      officerDesignation:
        fpoc.officerDesignation?.trim() || 'Designated Officer',
      wardOrOfficeName:
        fpoc.wardOrOfficeName?.trim() || 'Verify at local Ward/Setu office',
      phoneNumber: fpoc.phoneNumber?.trim() || 'Verify at local Ward/Setu office',
      officialEmail:
        fpoc.officialEmail?.trim() || 'Verify at local Ward/Setu office',
      portalUrl:
        sanitizePortalUrl(fpoc.portalUrl ?? '') ??
        'https://aaplesarkar.mahaonline.gov.in',
      officeHours: fpoc.officeHours?.trim() || 'Mon–Fri, 10:00 AM – 5:30 PM',
    },
  };
}
