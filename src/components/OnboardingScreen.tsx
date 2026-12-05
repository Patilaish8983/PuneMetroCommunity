import { useState, type FormEvent } from 'react';
import { ArrowRight, Building2, FileCheck2, Send, UserCheck } from 'lucide-react';
import type { CitizenProfile, LanguageCode } from '../types/civic';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import { validateOnboardingInput } from '../utils/civicLogic';

interface OnboardingScreenProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onComplete: (profile: CitizenProfile) => void;
}

export function OnboardingScreen({
  language,
  onLanguageChange,
  onComplete,
}: OnboardingScreenProps) {
  const t = TRANSLATIONS[language];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nameErrorCode, setNameErrorCode] = useState<
    'required' | 'too_short' | null
  >(null);
  const [phoneErrorCode, setPhoneErrorCode] = useState<
    'required' | 'invalid_format' | null
  >(null);

  const nameError =
    nameErrorCode === 'required'
      ? t.onboarding.errors.nameRequired
      : nameErrorCode === 'too_short'
        ? t.onboarding.errors.nameTooShort
        : null;

  const phoneError =
    phoneErrorCode === 'required'
      ? t.onboarding.errors.phoneRequired
      : phoneErrorCode === 'invalid_format'
        ? t.onboarding.errors.phoneInvalid
        : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateOnboardingInput(name, phone);
    if (!validation.valid) {
      setNameErrorCode(validation.nameError ?? null);
      setPhoneErrorCode(validation.phoneError ?? null);
      return;
    }

    setNameErrorCode(null);
    setPhoneErrorCode(null);
    onComplete({
      name: name.trim(),
      phone: validation.normalizedPhone,
      isDemo: false,
    });
  };

  const handleDemoLogin = () => {
    onComplete({
      name: 'Aarav Kulkarni',
      phone: '+91 98230 45120',
      isDemo: true,
    });
  };

  const icons = [Building2, FileCheck2, Send];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Institutional Context Column */}
        <section className="lg:col-span-7 bg-navy-900 text-white rounded-2xl p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-orange-300 tracking-wide">
              {t.onboarding.heroEyebrow}
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display font-bold tracking-tight leading-tight text-white [text-wrap:balance]">
              {t.onboarding.heroTitle}
            </h1>
            <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
              {t.onboarding.heroSubtitle}
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-navy-700/80">
            <h2 className="text-sm font-semibold text-slate-200">
              {t.onboarding.coverageTitle}
            </h2>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {t.onboarding.coverageItems.map((item, idx) => {
                const Icon = icons[idx] ?? Building2;
                return (
                  <div key={item.title} className="space-y-2">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-saffron-500 border border-navy-700">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Citizen Onboarding Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-navy-900">
              {t.onboarding.formTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {t.onboarding.formSubtitle}
            </p>

            {/* Preferred Language Selection */}
            <div className="mt-6">
              <span
                id="onboarding-lang-label"
                className="block text-sm font-semibold text-navy-900 mb-2"
              >
                {t.onboarding.chooseLanguage}
              </span>
              <div
                role="group"
                aria-labelledby="onboarding-lang-label"
                className="grid grid-cols-3 gap-2"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => onLanguageChange(opt.code)}
                      aria-pressed={selected}
                      className={`py-2.5 px-3 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600 ${
                        selected
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt.nativeLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="citizen-name"
                  className="block text-sm font-semibold text-navy-900 mb-1.5"
                >
                  {t.onboarding.nameLabel}
                </label>
                <input
                  id="citizen-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameErrorCode) setNameErrorCode(null);
                  }}
                  placeholder={t.onboarding.namePlaceholder}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? 'citizen-name-error' : undefined}
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-saffron-600 ${
                    nameError
                      ? 'border-red-500 bg-red-50/40'
                      : 'border-slate-300 bg-white'
                  }`}
                />
                {nameError && (
                  <p
                    id="citizen-name-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="citizen-phone"
                  className="block text-sm font-semibold text-navy-900 mb-1.5"
                >
                  {t.onboarding.phoneLabel}
                </label>
                <input
                  id="citizen-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneErrorCode) setPhoneErrorCode(null);
                  }}
                  placeholder={t.onboarding.phonePlaceholder}
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby={
                    phoneError ? 'citizen-phone-error' : undefined
                  }
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-saffron-600 ${
                    phoneError
                      ? 'border-red-500 bg-red-50/40'
                      : 'border-slate-300 bg-white'
                  }`}
                />
                {phoneError && (
                  <p
                    id="citizen-phone-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {phoneError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg text-sm font-semibold text-white bg-saffron-600 hover:bg-saffron-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
              >
                <span>{t.onboarding.continueCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-center text-xs font-medium text-slate-500 mb-3">
              {t.onboarding.orDivider}
            </p>
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-navy-900 bg-navy-50 hover:bg-navy-100 border border-navy-900/15 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron-600"
            >
              <UserCheck className="h-4 w-4 text-navy-800" aria-hidden="true" />
              <span>{t.onboarding.demoGuestCta}</span>
            </button>
            <p className="mt-2 text-center text-xs text-slate-500">
              {t.onboarding.demoNote}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
