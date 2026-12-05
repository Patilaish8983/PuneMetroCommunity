import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  X,
} from 'lucide-react';
import type {
  CitizenProfile,
  CivicAnalysisResult,
  ComplaintDraftResult,
  LanguageCode,
  SubmissionReceipt,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import {
  buildSafeMailtoUrl,
  buildSafeTelUrl,
  calculateSlaDeadline,
  formatDeadlineDate,
  generateReferenceId,
  isVerifiedContactValue,
  parseSlaTimeline,
  sanitizePortalUrl,
} from '../utils/civicLogic';

interface ComplaintDraftModalProps {
  isOpen: boolean;
  initialView: 'draft' | 'receipt';
  language: LanguageCode;
  citizen: CitizenProfile;
  problemText: string;
  analysis: CivicAnalysisResult;
  existingReceipt: SubmissionReceipt | null;
  onClose: () => void;
  onSubmitted: (receipt: SubmissionReceipt) => void;
  onStartNewIssue: () => void;
}

export function ComplaintDraftModal({
  isOpen,
  initialView,
  language,
  citizen,
  problemText,
  analysis,
  existingReceipt,
  onClose,
  onSubmitted,
  onStartNewIssue,
}: ComplaintDraftModalProps) {
  const t = TRANSLATIONS[language];

  const [viewMode, setViewMode] = useState<'draft' | 'receipt'>(initialView);
  const [draftStyleLanguage, setDraftStyleLanguage] = useState<'en' | 'mr'>(
    language === 'mr' ? 'mr' : 'en'
  );
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(
    existingReceipt
  );

  useEffect(() => {
    setViewMode(initialView);
  }, [initialView, isOpen]);

  useEffect(() => {
    setReceipt(existingReceipt);
  }, [existingReceipt]);

  const fetchDraft = async (styleLang: 'en' | 'mr') => {
    setIsGenerating(true);
    setDraftError(null);
    try {
      const response = await fetch('/api/draft-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: problemText,
          language,
          draftStyleLanguage: styleLang,
          citizenName: citizen.name,
          citizenPhone: citizen.phone,
          analysis,
        }),
      });
      const data = (await response.json()) as {
        draft?: ComplaintDraftResult;
        error?: string;
      };
      if (!response.ok || !data.draft) {
        throw new Error(data.error || 'Failed to generate complaint draft.');
      }
      setSubject(data.draft.subject);
      setBody(data.draft.body);
    } catch (err) {
      setDraftError(
        err instanceof Error
          ? err.message
          : 'Unable to draft the complaint right now.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (isOpen && viewMode === 'draft') {
      const initialStyle: 'en' | 'mr' = language === 'mr' ? 'mr' : 'en';
      setDraftStyleLanguage(initialStyle);
      void fetchDraft(initialStyle);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fpoc = analysis.firstPointOfContact;
  const mailtoUrl = buildSafeMailtoUrl(fpoc.officialEmail, subject, body);
  const telUrl = buildSafeTelUrl(fpoc.phoneNumber);
  const portalUrl =
    sanitizePortalUrl(fpoc.portalUrl) ?? 'https://aaplesarkar.mahaonline.gov.in';
  const hasVerifiedEmail = isVerifiedContactValue(fpoc.officialEmail);

  const handleCopyComplaint = () => {
    const fullText = `Subject: ${subject}\n\n${body}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(fullText);
    }
    setCopiedDraft(true);
    window.setTimeout(() => setCopiedDraft(false), 3000);
  };

  const handleMarkSubmitted = () => {
    const now = new Date();
    const parsedSla = parseSlaTimeline(
      analysis.slaTimeline,
      analysis.slaHoursOrDays,
      analysis.slaUnit
    );
    const deadline = calculateSlaDeadline(now, parsedSla);
    const formattedDeadline = formatDeadlineDate(
      deadline,
      parsedSla.unit,
      language
    );
    const refId = generateReferenceId(analysis.category, now);
    const firstAppellate =
      analysis.escalationLadder[1]?.designation ??
      analysis.escalationLadder[0]?.designation ??
      'First Appellate Authority';

    const newReceipt: SubmissionReceipt = {
      referenceId: refId,
      submittedAtIso: now.toISOString(),
      slaDeadlineIso: deadline.toISOString(),
      slaDeadlineFormatted: formattedDeadline,
      slaTimeline: analysis.slaTimeline,
      citizenName: citizen.name,
      citizenPhone: citizen.phone,
      authorityName: fpoc.wardOrOfficeName,
      officerDesignation: fpoc.officerDesignation,
      issueTitle: analysis.detectedIssueTitle,
      firstAppellateAuthority: firstAppellate,
    };

    setReceipt(newReceipt);
    setViewMode('receipt');
    onSubmitted(newReceipt);
  };

  const handleCopyReceipt = () => {
    if (!receipt) return;
    const summary = [
      `SamadhanSetu Reference ID: ${receipt.referenceId}`,
      `Issue: ${receipt.issueTitle}`,
      `Applicant: ${receipt.citizenName} (${receipt.citizenPhone})`,
      `Office: ${receipt.authorityName}`,
      `First Point of Contact: ${receipt.officerDesignation}`,
      `Citizen Charter SLA: ${receipt.slaTimeline}`,
      `Exact SLA Deadline: ${receipt.slaDeadlineFormatted}`,
      `Escalation Officer (if delayed): ${receipt.firstAppellateAuthority}`,
    ].join('\n');

    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(summary);
    }
    setCopiedReceipt(true);
    window.setTimeout(() => setCopiedReceipt(false), 3000);
  };

  const handleStyleToggle = (nextStyle: 'en' | 'mr') => {
    if (nextStyle === draftStyleLanguage || isGenerating) return;
    setDraftStyleLanguage(nextStyle);
    void fetchDraft(nextStyle);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complaint-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-navy-900 text-white px-6 py-5 flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2
              id="complaint-modal-title"
              className="text-lg sm:text-xl font-display font-bold text-white"
            >
              {viewMode === 'receipt' ? t.receipt.title : t.modal.title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              {viewMode === 'receipt' ? t.receipt.subtitle : t.modal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.closeLabel}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 transition-colors focus-visible:outline-2 focus-visible:outline-saffron-500 shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {viewMode === 'receipt' && receipt ? (
            <div className="space-y-6">
              {/* Highlighted Reference ID & SLA Deadline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.receipt.refIdLabel}</span>
                  </div>
                  <p
                    data-testid="reference-id-value"
                    className="mt-1.5 text-xl font-mono font-bold tabular-nums text-navy-900"
                  >
                    {receipt.referenceId}
                  </p>
                </div>

                <div className="rounded-xl bg-saffron-50 border border-saffron-500/40 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-saffron-700">
                    <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.receipt.slaDeadlineLabel}</span>
                  </div>
                  <p
                    data-testid="sla-deadline-value"
                    className="mt-1.5 text-lg font-mono font-bold tabular-nums text-navy-900"
                  >
                    {receipt.slaDeadlineFormatted}
                  </p>
                </div>
              </div>

              {/* Structured Receipt Metadata */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-slate-200 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    {t.receipt.citizenLabel}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {receipt.citizenName} ·{' '}
                    <span className="font-mono tabular-nums font-normal text-slate-600">
                      {receipt.citizenPhone}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    {t.receipt.issueLabel}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {receipt.issueTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    {t.receipt.authorityLabel}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {receipt.authorityName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    {t.receipt.officerLabel}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {receipt.officerDesignation}
                  </dd>
                </div>
              </dl>

              {/* Escalation Reminder */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed">
                {t.receipt.slaReminderNote(
                  receipt.firstAppellateAuthority,
                  receipt.slaDeadlineFormatted
                )}
              </div>

              {/* Receipt Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyReceipt}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-navy-900 bg-navy-50 hover:bg-navy-100 border border-navy-900/15 transition-colors whitespace-nowrap"
                >
                  {copiedReceipt ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>{t.receipt.receiptCopied}</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
                      <span>{t.receipt.copyReceiptCta}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-navy-900 border border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    {t.receipt.backToGuideCta}
                  </button>
                  <button
                    type="button"
                    onClick={onStartNewIssue}
                    className="px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-saffron-600 hover:bg-saffron-700 transition-colors whitespace-nowrap"
                  >
                    {t.receipt.newIssueCta}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Draft Language Switcher (Formal English / Formal Marathi) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <p className="text-xs text-slate-600">
                  {t.modal.draftLanguageNote}
                </p>
                <div className="flex items-center gap-2">
                  <div
                    role="group"
                    aria-label="Official Draft Language"
                    className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200"
                  >
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => handleStyleToggle('en')}
                      aria-pressed={draftStyleLanguage === 'en'}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        draftStyleLanguage === 'en'
                          ? 'bg-navy-900 text-white'
                          : 'text-slate-700 hover:text-navy-900'
                      }`}
                    >
                      Formal English
                    </button>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => handleStyleToggle('mr')}
                      aria-pressed={draftStyleLanguage === 'mr'}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        draftStyleLanguage === 'mr'
                          ? 'bg-navy-900 text-white'
                          : 'text-slate-700 hover:text-navy-900'
                      }`}
                    >
                      अधिकृत मराठी
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => void fetchDraft(draftStyleLanguage)}
                    aria-label={t.modal.regenerateCta}
                    className="p-2 rounded-lg text-slate-600 hover:text-navy-900 hover:bg-slate-100 border border-slate-200 transition-colors"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              {isGenerating ? (
                <div className="py-10 text-center space-y-3" aria-live="polite">
                  <Loader2
                    className="h-7 w-7 text-saffron-600 animate-spin mx-auto"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-display font-bold text-navy-900">
                    {t.modal.generatingTitle}
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {t.modal.generatingSubtitle}
                  </p>
                </div>
              ) : draftError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-sm text-red-800"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
                  <div className="space-y-2">
                    <p>{draftError}</p>
                    <button
                      type="button"
                      onClick={() => void fetchDraft(draftStyleLanguage)}
                      className="text-xs font-semibold underline underline-offset-4 text-red-900"
                    >
                      {t.modal.regenerateCta}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="draft-subject-input"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      {t.modal.subjectLabel}
                    </label>
                    <input
                      id="draft-subject-input"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus-visible:outline-2 focus-visible:outline-saffron-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="draft-body-textarea"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      {t.modal.bodyLabel}
                    </label>
                    <textarea
                      id="draft-body-textarea"
                      rows={9}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 leading-relaxed font-sans focus-visible:outline-2 focus-visible:outline-saffron-600"
                    />
                  </div>
                </div>
              )}

              {/* 4 Instant One-Click Submission Actions */}
              {!isGenerating && !draftError && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <h3 className="text-xs font-semibold text-slate-600">
                    {t.modal.actionsHeading}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Action 1: Send Official Email (mailto:) */}
                    <a
                      href={mailtoUrl}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{t.modal.sendEmailCta}</span>
                    </a>

                    {/* Action 2: Call First Point of Contact (tel:) */}
                    {telUrl ? (
                      <a
                        href={telUrl}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-navy-900 bg-navy-50 hover:bg-navy-100 border border-navy-900/15 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-navy-800" aria-hidden="true" />
                        <span className="truncate">
                          {t.modal.callOfficerCta} ({fpoc.phoneNumber})
                        </span>
                      </a>
                    ) : (
                      <div className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 text-center">
                        <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t.modal.unverifiedPhoneHint}</span>
                      </div>
                    )}

                    {/* Action 3: Copy Complaint & Open Official Portal */}
                    <a
                      href={portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleCopyComplaint}
                      className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-navy-900 bg-white hover:bg-slate-50 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600"
                    >
                      {copiedDraft ? (
                        <>
                          <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                          <span>{t.modal.copiedFeedback}</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{t.modal.copyAndPortalCta}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                        </>
                      )}
                    </a>

                    {/* Action 4: Mark as Submitted & Generate SamadhanSetu Reference ID */}
                    <button
                      type="button"
                      onClick={handleMarkSubmitted}
                      className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-display font-bold text-white bg-saffron-600 hover:bg-saffron-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                      <span>{t.modal.markSubmittedCta}</span>
                    </button>
                  </div>

                  {!hasVerifiedEmail && (
                    <p className="text-xs text-amber-800">
                      {t.modal.unverifiedEmailHint}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
