export type LanguageCode = 'en' | 'mr' | 'hi';

export type JourneyStep = 1 | 2 | 3 | 4;

export interface CitizenProfile {
  name: string;
  phone: string;
  isDemo: boolean;
}

export interface RoadmapStepItem {
  stepNumber: number;
  title: string;
  description: string;
}

export interface EscalationTier {
  level: string;
  designation: string;
  office: string;
  whenToApproach: string;
}

export interface FirstPointOfContact {
  officerDesignation: string;
  wardOrOfficeName: string;
  phoneNumber: string;
  officialEmail: string;
  portalUrl: string;
  officeHours: string;
}

export interface CivicAnalysisResult {
  category: 'municipal' | 'revenue_certificate' | 'other_civic';
  detectedIssueTitle: string;
  issueSummary: string;
  responsibleAuthority: string;
  wardOrTaluka: string;
  department: string;
  specificService: string;
  slaTimeline: string;
  slaHoursOrDays: number;
  slaUnit: 'hours' | 'working_days' | 'days';
  citizenCharterReference: string;
  roadmapSteps: RoadmapStepItem[];
  requiredDocuments: string[];
  escalationLadder: EscalationTier[];
  firstPointOfContact: FirstPointOfContact;
}

export interface ComplaintDraftResult {
  subject: string;
  body: string;
  formalLanguageLabel: string;
}

export interface SubmissionReceipt {
  referenceId: string;
  submittedAtIso: string;
  slaDeadlineIso: string;
  slaDeadlineFormatted: string;
  slaTimeline: string;
  citizenName: string;
  citizenPhone: string;
  authorityName: string;
  officerDesignation: string;
  issueTitle: string;
  firstAppellateAuthority: string;
}
