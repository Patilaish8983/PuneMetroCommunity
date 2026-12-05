import {
  ArrowDown,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  Phone,
  Send,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import type {
  CivicAnalysisResult,
  JourneyStep,
  LanguageCode,
  SubmissionReceipt,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import {
  buildSafeTelUrl,
  isVerifiedContactValue,
  sanitizePortalUrl,
} from '../utils/civicLogic';

interface CivicResultsViewProps {
  language: LanguageCode;
  problemText: string;
  analysis: CivicAnalysisResult;
  checkedDocs: Record<number, boolean>;
  receipt: SubmissionReceipt | null;
  onToggleDoc: (index: number) => void;
  onEditIssue: () => void;
  onStepFocus: (step: JourneyStep) => void;
  onOpenComplaintModal: () => void;
  onViewReceipt: () => void;
}

export function CivicResultsView({
  language,
  problemText,
  analysis,
  checkedDocs,
  receipt,
  onToggleDoc,
  onEditIssue,
  onStepFocus,
  onOpenComplaintModal,
  onViewReceipt,
}: CivicResultsViewProps) {
  const t = TRANSLATIONS[language];
  const checkedCount = analysis.requiredDocuments.filter(
    (_, idx) => Boolean(checkedDocs[idx])
  ).length;
  const totalDocs = analysis.requiredDocuments.length;

  const fpoc = analysis.firstPointOfContact;
  const safePortalUrl = sanitizePortalUrl(fpoc.portalUrl);
  const safeTelUrl = buildSafeTelUrl(fpoc.phoneNumber);
  const hasVerifiedEmail = isVerifiedContactValue(fpoc.officialEmail);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Compact Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-500">
            {t.step1.inputLabel}
          </p>
          <p className="mt-0.5 text-sm font-medium text-navy-900 truncate">
            “{problemText}”
          </p>
        </div>
        <button
          type="button"
          onClick={onEditIssue}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-navy-900 bg-white border border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.results.editIssueCta}</span>
        </button>
      </div>

      {/* Receipt confirmation banner if submitted */}
      {receipt && (
        <section
          aria-live="polite"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-emerald-50 border border-emerald-200 px-6 py-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-display font-bold text-emerald-950">
                {t.results.submittedBannerTitle} ·{' '}
                <span className="font-mono tabular-nums">
                  {receipt.referenceId}
                </span>
              </h2>
              <p className="text-xs text-emerald-800 mt-0.5">
                {t.receipt.slaDeadlineLabel}:{' '}
                <strong className="font-mono tabular-nums">
                  {receipt.slaDeadlineFormatted}
                </strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onViewReceipt}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>{t.results.viewReceiptCta}</span>
          </button>
        </section>
      )}

      {/* =================================================================== */}
      {/* STAGE 2: SAMADHANSETU CIVIC DIAGNOSIS                               */}
      {/* =================================================================== */}
      <section
        id="stage-2-diagnosis"
        aria-labelledby="stage-2-heading"
        className="scroll-mt-6 bg-white rounded-2xl border border-slate-200 overflow-hidden"
      >
        <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-navy-700">
              02 · {t.steps[2]}
            </p>
            <h1
              id="stage-2-heading"
              className="mt-1 text-2xl sm:text-3xl font-display font-bold text-navy-900 tracking-tight [text-wrap:balance]"
            >
              {t.results.stage2Title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t.results.stage2Subtitle}
            </p>
          </div>

          {/* Highlighted Citizen Charter SLA Timeline Badge */}
          <div className="shrink-0 rounded-xl bg-saffron-50 border border-saffron-500/40 px-4 py-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-saffron-600 text-white shrink-0">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-saffron-700">
                {t.results.slaLabel}
              </p>
              <p className="text-lg font-display font-bold text-navy-900 tabular-nums leading-tight">
                {analysis.slaTimeline}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 sm:px-8 py-6 space-y-6">
          {/* Detected Issue & Summary */}
          <div>
            <p className="text-xs font-semibold text-slate-500">
              {t.results.detectedIssueLabel}
            </p>
            <h2 className="mt-1 text-xl font-display font-bold text-navy-900">
              {analysis.detectedIssueTitle}
            </h2>
            <p className="mt-2 text-base text-slate-700 leading-relaxed max-w-3xl">
              {analysis.issueSummary}
            </p>
          </div>

          {/* Structured Jurisdiction & Service Grid with hairline dividers */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-slate-200">
            <div>
              <dt className="text-xs font-semibold text-slate-500">
                {t.results.authorityLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900 leading-snug">
                {analysis.responsibleAuthority}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500">
                {t.results.wardLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900 leading-snug">
                {analysis.wardOrTaluka}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500">
                {t.results.departmentLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900 leading-snug">
                {analysis.department}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500">
                {t.results.serviceLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900 leading-snug">
                {analysis.specificService}
              </dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              <strong className="font-semibold text-slate-700">
                {t.results.charterRefLabel}:
              </strong>{' '}
              {analysis.citizenCharterReference}
            </p>
            <button
              type="button"
              onClick={() => onStepFocus(3)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-navy-800 hover:text-saffron-700 transition-colors whitespace-nowrap"
            >
              <span>{t.results.proceedToRoadmapCta}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* STAGE 3: YOUR ACTION ROADMAP                                        */}
      {/* =================================================================== */}
      <section
        id="stage-3-roadmap"
        aria-labelledby="stage-3-heading"
        className="scroll-mt-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-navy-700">
              03 · {t.steps[3]}
            </p>
            <h2
              id="stage-3-heading"
              className="mt-1 text-2xl sm:text-3xl font-display font-bold text-navy-900 tracking-tight"
            >
              {t.results.stage3Title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.results.stage3Subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStepFocus(4)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-saffron-700 hover:text-saffron-600 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.results.proceedToRaiseCta}</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 4-Step Visual Roadmap Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <h3 className="text-base font-display font-bold text-navy-900 mb-5">
            {t.results.roadmapTitle}
          </h3>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {analysis.roadmapSteps.map((step) => (
              <li
                key={step.stepNumber}
                className="relative flex flex-col pt-3 border-t-2 border-navy-900/15"
              >
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-white text-xs font-mono font-semibold tabular-nums shrink-0">
                    {step.stepNumber}
                  </span>
                  <h4 className="text-sm font-display font-bold text-navy-900 leading-snug">
                    {step.title}
                  </h4>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Interactive Checklist + Official Escalation Ladder (2-Column Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Required Documents / Action Checklist */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <h3 className="text-base font-display font-bold text-navy-900">
                {t.results.checklistTitle}
              </h3>
              <span
                data-testid="checklist-progress"
                className="text-xs font-mono font-semibold tabular-nums text-navy-800 whitespace-nowrap"
              >
                {t.results.checklistProgress(checkedCount, totalDocs)}
              </span>
            </div>

            <ul className="mt-4 divide-y divide-slate-100 flex-1">
              {analysis.requiredDocuments.map((doc, idx) => {
                const isChecked = Boolean(checkedDocs[idx]);
                const inputId = `doc-check-${idx}`;
                return (
                  <li key={`${doc}-${idx}`} className="py-3 first:pt-1 last:pb-1">
                    <label
                      htmlFor={inputId}
                      className="flex items-start gap-3 cursor-pointer select-none group"
                    >
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleDoc(idx)}
                        className="mt-0.5 h-5 w-5 rounded border-slate-300 text-saffron-600 accent-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600 cursor-pointer shrink-0"
                      />
                      <span
                        className={`text-sm leading-relaxed transition-colors ${
                          isChecked
                            ? 'line-through text-slate-400'
                            : 'text-slate-800 group-hover:text-navy-900'
                        }`}
                      >
                        {doc}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Official Escalation Ladder */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col">
            <div className="pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShieldAlert
                  className="h-4.5 w-4.5 text-saffron-600 shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-base font-display font-bold text-navy-900">
                  {t.results.escalationTitle}
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {t.results.escalationSubtitle}
              </p>
            </div>

            <ol className="mt-4 divide-y divide-slate-100 flex-1">
              {analysis.escalationLadder.map((tier, idx) => (
                <li
                  key={`${tier.level}-${idx}`}
                  className="py-4 first:pt-1 last:pb-1 flex items-start gap-3.5"
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-mono font-semibold tabular-nums ${
                      idx === 0
                        ? 'bg-navy-900 text-white'
                        : idx === 1
                          ? 'bg-saffron-600 text-white'
                          : 'bg-slate-200 text-navy-900'
                    }`}
                  >
                    L{idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-saffron-700">
                      {tier.level}
                    </p>
                    <p className="mt-0.5 text-sm font-display font-bold text-navy-900">
                      {tier.designation}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {tier.office}
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-1">
                      {tier.whenToApproach}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* STAGE 4: FIRST POINT OF CONTACT & RAISE COMPLAINT ACTION MODULE     */}
      {/* =================================================================== */}
      <section
        id="stage-4-action"
        aria-labelledby="stage-4-heading"
        className="scroll-mt-6 bg-navy-900 text-white rounded-2xl overflow-hidden"
      >
        <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-semibold text-saffron-500">
                04 · {t.steps[4]}
              </p>
              <h2
                id="stage-4-heading"
                className="mt-1 text-2xl sm:text-3xl font-display font-bold text-white tracking-tight [text-wrap:balance]"
              >
                {t.results.stage4Title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300 leading-relaxed max-w-xl">
                {t.results.stage4Subtitle}
              </p>
            </div>

            {/* First Point of Contact Structured Details */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-5 border-t border-navy-700/80">
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <UserCheck className="h-3.5 w-3.5 text-saffron-500" aria-hidden="true" />
                  <span>{t.results.officerLabel}</span>
                </dt>
                <dd className="mt-1 text-base font-display font-bold text-white">
                  {fpoc.officerDesignation}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Building2 className="h-3.5 w-3.5 text-saffron-500" aria-hidden="true" />
                  <span>{t.results.officeLabel}</span>
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-100">
                  {fpoc.wardOrOfficeName}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Phone className="h-3.5 w-3.5 text-saffron-500" aria-hidden="true" />
                  <span>{t.results.phoneLabel}</span>
                </dt>
                <dd className="mt-1 text-sm font-mono tabular-nums text-white">
                  {safeTelUrl ? (
                    <a
                      href={safeTelUrl}
                      className="hover:text-saffron-500 underline underline-offset-4 transition-colors"
                    >
                      {fpoc.phoneNumber}
                    </a>
                  ) : (
                    <span className="font-sans text-amber-200">
                      {fpoc.phoneNumber}
                    </span>
                  )}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Mail className="h-3.5 w-3.5 text-saffron-500" aria-hidden="true" />
                  <span>{t.results.emailLabel}</span>
                </dt>
                <dd className="mt-1 text-sm font-mono text-white break-all">
                  {hasVerifiedEmail ? (
                    fpoc.officialEmail
                  ) : (
                    <span className="font-sans text-amber-200">
                      {fpoc.officialEmail}
                    </span>
                  )}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Globe className="h-3.5 w-3.5 text-saffron-500" aria-hidden="true" />
                  <span>{t.results.portalLabel}</span>
                </dt>
                <dd className="mt-1 text-sm">
                  {safePortalUrl ? (
                    <a
                      href={safePortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-saffron-500 hover:text-orange-300 underline underline-offset-4 transition-colors"
                    >
                      <span>{fpoc.portalUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-amber-200">{fpoc.portalUrl}</span>
                  )}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-saffron-500" aria-hidden="true" />
                  <span>{t.results.hoursLabel}</span>
                </dt>
                <dd className="mt-1 text-sm text-slate-200">
                  {fpoc.officeHours}
                </dd>
              </div>
            </dl>
          </div>

          {/* Primary Action Column */}
          <div className="lg:col-span-5 bg-navy-800 rounded-xl border border-navy-700 p-6 flex flex-col justify-between space-y-5">
            <div>
              <p className="text-xs font-semibold text-saffron-500">
                {t.results.slaLabel}
              </p>
              <p className="mt-1 text-2xl font-display font-bold text-white tabular-nums">
                {analysis.slaTimeline}
              </p>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                {analysis.citizenCharterReference}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenComplaintModal}
              className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-5 rounded-xl text-sm sm:text-base font-display font-bold text-white bg-saffron-600 hover:bg-saffron-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
            >
              <Send className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t.results.raiseComplaintCta}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
