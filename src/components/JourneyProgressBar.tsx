import { Check } from 'lucide-react';
import type { JourneyStep, LanguageCode } from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';

interface JourneyProgressBarProps {
  language: LanguageCode;
  activeStep: JourneyStep;
  maxUnlockedStep: JourneyStep;
  isOnboarded: boolean;
  onStepSelect?: (step: JourneyStep) => void;
}

const STEPS: JourneyStep[] = [1, 2, 3, 4];

export function JourneyProgressBar({
  language,
  activeStep,
  maxUnlockedStep,
  isOnboarded,
  onStepSelect,
}: JourneyProgressBarProps) {
  const t = TRANSLATIONS[language];

  return (
    <nav
      aria-label="Citizen Journey Progress"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
          {STEPS.map((stepNum, idx) => {
            const isCurrent = isOnboarded && activeStep === stepNum;
            const isCompleted =
              isOnboarded &&
              (stepNum < activeStep ||
                (maxUnlockedStep === 4 && stepNum < maxUnlockedStep && stepNum !== activeStep));
            const isClickable =
              isOnboarded && Boolean(onStepSelect) && stepNum <= maxUnlockedStep;

            return (
              <li key={stepNum} className="relative flex items-center">
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => isClickable && onStepSelect?.(stepNum)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`group w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600 ${
                    isCurrent
                      ? 'bg-saffron-50 text-navy-900 border border-saffron-500/40'
                      : isCompleted
                        ? 'bg-slate-50 text-navy-900 border border-slate-200 hover:bg-navy-50 cursor-pointer'
                        : isClickable
                          ? 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer'
                          : 'bg-white text-slate-400 border border-transparent cursor-default'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-mono font-semibold tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-saffron-600 text-white'
                        : isCompleted
                          ? 'bg-emerald-700 text-white'
                          : isClickable
                            ? 'bg-navy-900 text-white'
                            : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      stepNum
                    )}
                  </span>
                  <span className="min-w-0 flex-1 text-xs sm:text-sm font-semibold leading-tight truncate">
                    <span className="sr-only">Step {stepNum}: </span>
                    {t.steps[stepNum]}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 text-slate-300 text-xs select-none"
                  >
                    →
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
