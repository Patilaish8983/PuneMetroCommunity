import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
} from 'lucide-react';
import type { CitizenProfile, LanguageCode } from '../types/civic';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructorLike;
  webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
}

interface ProblemInputScreenProps {
  language: LanguageCode;
  citizen: CitizenProfile;
  problemText: string;
  isAnalyzing: boolean;
  apiError: string | null;
  onProblemChange: (val: string) => void;
  onAnalyze: (text: string) => void;
}

export function ProblemInputScreen({
  language,
  citizen,
  problemText,
  isAnalyzing,
  apiError,
  onProblemChange,
  onAnalyze,
}: ProblemInputScreenProps) {
  const t = TRANSLATIONS[language];
  const speechLocale =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechLocale ?? 'en-IN';

  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const baseTextRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
      }
    };
  }, []);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setIsListening(false);
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      stopListening();
      return;
    }

    setVoiceMessage(null);
    setLocalError(null);

    const win = window as unknown as WindowWithSpeech;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceMessage(t.step1.micUnsupported);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = speechLocale;
      recognition.continuous = false;
      recognition.interimResults = true;

      baseTextRef.current = problemText.trim();

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0]?.transcript ?? '';
        }
        const combined = baseTextRef.current
          ? `${baseTextRef.current} ${transcript.trim()}`
          : transcript.trim();
        onProblemChange(combined);
      };

      recognition.onerror = () => {
        setVoiceMessage(t.step1.micError);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setVoiceMessage(t.step1.micError);
      setIsListening(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = problemText.trim();
    if (!cleaned) {
      setLocalError(t.step1.emptyProblemError);
      return;
    }
    if (isListening) {
      stopListening();
    }
    setLocalError(null);
    onAnalyze(cleaned);
  };

  const handleSampleClick = (prompt: string) => {
    setLocalError(null);
    onProblemChange(prompt);
  };

  const firstName = citizen.name.split(' ')[0] || citizen.name;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-medium text-slate-500">
          {citizen.name} · <span className="font-mono tabular-nums">{citizen.phone}</span>
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-navy-900 tracking-tight leading-tight [text-wrap:balance]">
          {t.step1.greeting(firstName)}
        </h1>
        <p className="mt-2.5 text-base text-slate-600 leading-relaxed max-w-2xl">
          {t.step1.subtitle}
        </p>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label
                htmlFor="civic-problem-input"
                className="text-sm font-semibold text-navy-900"
              >
                {t.step1.inputLabel}
              </label>
              <button
                type="button"
                onClick={toggleVoiceInput}
                disabled={isAnalyzing}
                aria-pressed={isListening}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600 ${
                  isListening
                    ? 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                    : 'bg-navy-50 text-navy-900 border-navy-900/15 hover:bg-navy-100'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                    <span>{t.step1.micStop}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-saffron-600" aria-hidden="true" />
                    <span>
                      {t.step1.micStart} ({speechLocale})
                    </span>
                  </>
                )}
              </button>
            </div>

            {isListening && (
              <p
                role="status"
                aria-live="polite"
                className="mb-2.5 text-xs font-semibold text-saffron-700 bg-saffron-50 border border-saffron-200 rounded-lg px-3 py-2"
              >
                {t.step1.micListening(speechLocale)}
              </p>
            )}

            {voiceMessage && (
              <p
                role="status"
                className="mb-2.5 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"
              >
                {voiceMessage}
              </p>
            )}

            <textarea
              id="civic-problem-input"
              rows={5}
              value={problemText}
              disabled={isAnalyzing}
              onChange={(e) => {
                onProblemChange(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder={t.step1.inputPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 placeholder:text-slate-400 leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-saffron-600 disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>

          {(localError || apiError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
              <span>{localError || apiError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
            <p className="text-xs text-slate-500">
              Pune Municipal Corporation (PMC) · Haveli Tehsil · Maharashtra RTS Act
            </p>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-lg text-sm font-semibold text-white bg-saffron-600 hover:bg-saffron-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.step1.analyzingCta}</span>
                </>
              ) : (
                <>
                  <span>{t.step1.submitCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Quick-Test Demo Sample Chips */}
        <div className="mt-7 pt-6 border-t border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-3">
            <Sparkles className="h-3.5 w-3.5 text-saffron-600" aria-hidden="true" />
            <span>{t.step1.quickSamplesTitle}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {t.step1.samples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                disabled={isAnalyzing}
                onClick={() => handleSampleClick(sample.prompt)}
                className="text-left px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-saffron-50 hover:border-saffron-400 text-sm font-medium text-navy-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {isAnalyzing && (
        <section
          aria-live="polite"
          className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8"
        >
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 text-saffron-600 animate-spin shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-base font-display font-bold text-navy-900">
                {t.loading.title}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {t.loading.subtitle}
              </p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
            <div className="h-20 rounded-xl bg-slate-100" />
            <div className="h-20 rounded-xl bg-slate-100" />
            <div className="h-20 rounded-xl bg-slate-100" />
          </div>
        </section>
      )}
    </main>
  );
}
