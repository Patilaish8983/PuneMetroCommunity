import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CivicAnalysisResult,
  ComplaintDraftResult,
  LanguageCode,
} from '../src/types/civic';
import { normalizeCivicAnalysis } from '../src/utils/civicLogic';

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please verify your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  mr: 'Marathi (मराठी)',
  hi: 'Hindi (हिंदी)',
};

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('ECONNRESET');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 600 * attempt));
    }
  }
  throw lastError;
}

const ANALYSIS_SYSTEM_INSTRUCTION = `You are SamadhanSetu ("Your Personal AI Civic Guide"), an expert civic-tech assistant strictly grounded in Pune & Maharashtra Citizen Charter rules and the Maharashtra Right to Public Services (RTS) Act, 2015.

MANDATORY KNOWLEDGE BASE ROUTING RULES:
1. MUNICIPAL ISSUES (water supply, blocked drainage, waterlogging, sewage, roads, potholes, garbage, solid waste, streetlights, stormwater, sanitation in Hadapsar or Pune):
   - Set category = "municipal"
   - Responsible Authority: PMC Hadapsar-Mundhwa Regional Ward Office (translate descriptive labels naturally into the target language if Marathi/Hindi, while keeping the exact official office name recognizable)
   - Ward/Taluka: Hadapsar-Mundhwa Regional Ward Office, Pune Municipal Corporation (PMC)
   - First Point of Contact:
     * Officer Designation: Junior Engineer (Ward Office)
     * Ward/Office Name: PMC Hadapsar-Mundhwa Regional Ward Office
     * Phone Number: "020-26871412" (EXACT, NEVER change)
     * Official Email: "hadapsarward@punecorporation.org" (EXACT, NEVER change)
     * Portal URL: "https://pmc.gov.in" (EXACT, NEVER change)
   - Typical PMC Citizen Charter SLA: 48 Hours for drainage/waterlogging/water leakage/streetlights/garbage emergencies; 7 Days for routine road repairs.
   - Escalation Ladder MUST follow:
     1. First Point of Contact: Junior Engineer (Ward Office), PMC Hadapsar-Mundhwa Regional Ward Office
     2. First Appellate Authority: Assistant Municipal Commissioner (Ward Officer), PMC Hadapsar-Mundhwa Regional Ward Office
     3. Second Appellate Authority: Deputy Municipal Commissioner (Zone 4), Pune Municipal Corporation

2. CERTIFICATES OR REVENUE ISSUES (Income Certificate, Caste Certificate, Domicile Certificate, Age/Nationality, Non-Creamy Layer, Ration Card, 7/12 extract, Tehsil/Setu services):
   - Set category = "revenue_certificate"
   - Responsible Authority: Haveli Tehsil Office / Aaple Sarkar
   - Ward/Taluka: Haveli Taluka, Pune District (Hadapsar Sajja)
   - First Point of Contact:
     * Officer Designation: Circle Officer / Talathi (Hadapsar Sajja)
     * Ward/Office Name: Haveli Tehsil Office / Aaple Sarkar
     * Phone Number: "020-26123344" (EXACT, NEVER change)
     * Official Email: "tahsil.haveli@maharashtra.gov.in" (EXACT, NEVER change)
     * Portal URL: "https://mahaonline.gov.in" (EXACT, NEVER change)
   - Typical Maharashtra RTS Citizen Charter SLA: 15 Working Days for Income Certificate / Domicile Certificate; 21-45 Working Days for Caste Certificate; 15 Working Days for Ration Card services.
   - Escalation Ladder MUST follow:
     1. First Point of Contact: Circle Officer / Talathi (Hadapsar Sajja), Haveli Tehsil Office
     2. First Appellate Authority: Tahsildar, Haveli, Haveli Tehsil Office
     3. Second Appellate Authority: Sub-Divisional Officer (SDO), Haveli, Pune

3. ANY OTHER CIVIC QUERY (electricity/MSEDCL, police, traffic, regional transport/RTO, state health, housing, etc.):
   - Set category = "other_civic"
   - Provide accurate Maharashtra Citizen Charter / RTS Act guidance.
   - CRITICAL: NEVER invent fake phone numbers or fake email addresses. Set phoneNumber and officialEmail to "Verify at local Ward/Setu office" (in English) or clearly indicate "Verify at local Ward/Setu office" alongside the localized text. Use "https://aaplesarkar.mahaonline.gov.in" as the portalUrl unless a verified Maharashtra govt portal directly applies.

OUTPUT LANGUAGE RULE:
- Respond in the EXACT language requested by the user (English, Marathi, or Hindi) for all human-readable text fields: detectedIssueTitle, issueSummary, responsibleAuthority, wardOrTaluka, department, specificService, slaTimeline, citizenCharterReference, roadmapSteps, requiredDocuments, escalationLadder, officerDesignation, wardOrOfficeName, and officeHours.
- Always keep phoneNumber, officialEmail, and portalUrl in standard ASCII format exactly as specified above.
- Roadmap steps MUST contain exactly 4 clear stages:
  Step 1: Document / Photo Evidence Check
  Step 2: Approach First Point of Contact
  Step 3: Track Within Citizen Charter SLA
  Step 4: Escalate to Appellate Authority if Delayed`;

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: 'One of: municipal, revenue_certificate, other_civic',
    },
    detectedIssueTitle: {
      type: Type.STRING,
      description: 'Concise 5-10 word title of the detected civic issue in the user language.',
    },
    issueSummary: {
      type: Type.STRING,
      description: '2-3 sentence empathetic, clear diagnosis summary in the user language.',
    },
    responsibleAuthority: {
      type: Type.STRING,
      description: 'Official responsible authority name in the user language.',
    },
    wardOrTaluka: {
      type: Type.STRING,
      description: 'Specific Ward or Taluka jurisdiction in the user language.',
    },
    department: {
      type: Type.STRING,
      description: 'Specific government department name in the user language.',
    },
    specificService: {
      type: Type.STRING,
      description: 'Specific Citizen Charter service category in the user language.',
    },
    slaTimeline: {
      type: Type.STRING,
      description: 'Highlighted Citizen Charter SLA duration in user language (e.g., "48 Hours", "15 Working Days", "48 तास", "15 कार्यदिवस").',
    },
    slaHoursOrDays: {
      type: Type.INTEGER,
      description: 'Numeric count for the SLA timeline (e.g., 48 or 15).',
    },
    slaUnit: {
      type: Type.STRING,
      description: 'Exactly one of: hours, working_days, days',
    },
    citizenCharterReference: {
      type: Type.STRING,
      description: 'Relevant Maharashtra Right to Public Services Act or PMC Citizen Charter citation.',
    },
    roadmapSteps: {
      type: Type.ARRAY,
      description: 'Exactly 4 actionable roadmap steps tailored to this specific issue.',
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
        },
        required: ['stepNumber', 'title', 'description'],
      },
    },
    requiredDocuments: {
      type: Type.ARRAY,
      description: '4 to 6 specific required documents or immediate evidence checklist items.',
      items: { type: Type.STRING },
    },
    escalationLadder: {
      type: Type.ARRAY,
      description: '3-tier official escalation ladder from First Point of Contact to Second Appellate Authority.',
      items: {
        type: Type.OBJECT,
        properties: {
          level: { type: Type.STRING },
          designation: { type: Type.STRING },
          office: { type: Type.STRING },
          whenToApproach: { type: Type.STRING },
        },
        required: ['level', 'designation', 'office', 'whenToApproach'],
      },
    },
    firstPointOfContact: {
      type: Type.OBJECT,
      properties: {
        officerDesignation: { type: Type.STRING },
        wardOrOfficeName: { type: Type.STRING },
        phoneNumber: { type: Type.STRING },
        officialEmail: { type: Type.STRING },
        portalUrl: { type: Type.STRING },
        officeHours: { type: Type.STRING },
      },
      required: [
        'officerDesignation',
        'wardOrOfficeName',
        'phoneNumber',
        'officialEmail',
        'portalUrl',
        'officeHours',
      ],
    },
  },
  required: [
    'category',
    'detectedIssueTitle',
    'issueSummary',
    'responsibleAuthority',
    'wardOrTaluka',
    'department',
    'specificService',
    'slaTimeline',
    'slaHoursOrDays',
    'slaUnit',
    'citizenCharterReference',
    'roadmapSteps',
    'requiredDocuments',
    'escalationLadder',
    'firstPointOfContact',
  ],
};

export async function analyzeCivicProblem(
  problem: string,
  language: LanguageCode
): Promise<CivicAnalysisResult> {
  const ai = getGeminiClient();
  const targetLang = LANGUAGE_NAMES[language];

  const prompt = `Selected Citizen Language: ${targetLang}
Citizen's Civic Issue Description:
"""
${problem}
"""

Analyze this civic problem under Pune & Maharashtra Citizen Charter rules and return the strict JSON output in ${targetLang}.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: ANALYSIS_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_SCHEMA,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty civic analysis response.');
  }

  let parsed: Partial<CivicAnalysisResult>;
  try {
    parsed = JSON.parse(rawText) as Partial<CivicAnalysisResult>;
  } catch {
    throw new Error('Failed to parse structured JSON response from Gemini.');
  }

  return normalizeCivicAnalysis(parsed);
}

const DRAFT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    subject: {
      type: Type.STRING,
      description: 'Formal subject line for email or official application.',
    },
    body: {
      type: Type.STRING,
      description:
        'Complete, ready-to-send formal official complaint or application letter with Date, To (Officer Designation & Office), Subject, Respected Sir/Madam, structured problem description, Citizen Charter SLA citation, request for timely action, and Applicant signature block with Name and Phone Number.',
    },
    formalLanguageLabel: {
      type: Type.STRING,
      description: 'Short label of the language used in the draft, e.g., "Formal English" or "औपचारिक मराठी".',
    },
  },
  required: ['subject', 'body', 'formalLanguageLabel'],
};

export async function generateOfficialDraft(params: {
  problem: string;
  language: LanguageCode;
  draftStyleLanguage: 'en' | 'mr';
  citizenName: string;
  citizenPhone: string;
  analysis: CivicAnalysisResult;
}): Promise<ComplaintDraftResult> {
  const ai = getGeminiClient();
  const todayFormatted = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const outputLangDesc =
    params.draftStyleLanguage === 'mr'
      ? 'Formal Official Marathi (अधिकृत शासकीय मराठी, standard Maharashtra Government / PMC / Tehsil letter format)'
      : 'Formal Official English (standard Indian municipal / revenue office application format)';

  const prompt = `Draft a crisp, respectful, legally grounded official civic complaint / service application letter in ${outputLangDesc}.

Details to include accurately (do NOT leave blank placeholders like [Your Name] or [Date]):
- Date: ${todayFormatted}
- Applicant Full Name: ${params.citizenName}
- Applicant Contact Number: ${params.citizenPhone}
- Addressed To (First Point of Contact): ${params.analysis.firstPointOfContact.officerDesignation}
- Office / Ward Name: ${params.analysis.firstPointOfContact.wardOrOfficeName}
- Department: ${params.analysis.department}
- Specific Service: ${params.analysis.specificService}
- Citizen Charter SLA Timeline: ${params.analysis.slaTimeline}
- Charter Reference: ${params.analysis.citizenCharterReference}
- Citizen's Original Problem Description:
"""
${params.problem}
"""

Requirements:
1. Reference the exact Citizen Charter SLA (${params.analysis.slaTimeline}) and ${params.analysis.citizenCharterReference} politely to request timely resolution.
2. Keep the body clear, well-spaced with newlines, under 220 words, ready to paste directly into an official email or government portal.
3. End with the applicant's full name (${params.citizenName}) and phone number (${params.citizenPhone}).`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert Maharashtra civic documentation specialist. Draft formal, concise, respectful government complaints and service applications ready for immediate submission.',
        responseMimeType: 'application/json',
        responseSchema: DRAFT_SCHEMA,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty complaint draft.');
  }

  const parsed = JSON.parse(rawText) as Partial<ComplaintDraftResult>;
  return {
    subject:
      parsed.subject?.trim() ||
      `Official Request: ${params.analysis.detectedIssueTitle}`,
    body: parsed.body?.trim() || '',
    formalLanguageLabel:
      parsed.formalLanguageLabel?.trim() ||
      (params.draftStyleLanguage === 'mr' ? 'औपचारिक मराठी' : 'Formal English'),
  };
}
