import { LogOut, Plus } from 'lucide-react';
import type { CitizenProfile, LanguageCode } from '../types/civic';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';

interface HeaderBarProps {
  language: LanguageCode;
  citizen: CitizenProfile | null;
  hasAnalysis: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onNewIssue: () => void;
  onSignOut: () => void;
}

export function HeaderBar({
  language,
  citizen,
  hasAnalysis,
  onLanguageChange,
  onNewIssue,
  onSignOut,
}: HeaderBarProps) {
  const t = TRANSLATIONS[language];

  return (
    <header className="bg-navy-900 text-white border-b border-navy-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Clean single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (citizen && hasAnalysis) {
              onNewIssue();
            }
          }}
          className="inline-flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-500 rounded"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="6" fill="#EA580C" />
            <path
              d="M5 19.5H23M7 19.5V15.5C7 11.91 10.13 9 14 9C17.87 9 21 11.91 21 15.5V19.5M10.5 19.5V15.5C10.5 13.7 12.07 12.25 14 12.25C15.93 12.25 17.5 13.7 17.5 15.5V19.5"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{t.brandName}</span>
        </a>

        {/* Zone 2: Clean Language Switcher */}
        <div
          role="group"
          aria-label={t.nav.languageLabel}
          className="flex items-center gap-1 bg-navy-800 p-1 rounded-lg border border-navy-700/80 shrink-0"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                aria-pressed={active}
                className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-saffron-500 ${
                  active
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:text-white hover:bg-navy-700'
                }`}
              >
                {opt.nativeLabel}
              </button>
            );
          })}
        </div>

        {/* Zone 3: Single Primary Contextual Action */}
        <div className="flex items-center gap-3 shrink-0">
          {citizen ? (
            hasAnalysis ? (
              <button
                type="button"
                onClick={onNewIssue}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-saffron-600 hover:bg-saffron-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.newIssue}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:text-white border border-navy-700 hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.signOut}</span>
              </button>
            )
          ) : (
            <span className="hidden md:inline text-xs font-medium text-slate-300 whitespace-nowrap shrink-0">
              {t.tagline}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
