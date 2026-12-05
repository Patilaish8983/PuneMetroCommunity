/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CivicResultsView } from './components/CivicResultsView';
import { ComplaintDraftModal } from './components/ComplaintDraftModal';
import { HeaderBar } from './components/HeaderBar';
import { JourneyProgressBar } from './components/JourneyProgressBar';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProblemInputScreen } from './components/ProblemInputScreen';
import type {
  CitizenProfile,
  CivicAnalysisResult,
  JourneyStep,
  LanguageCode,
  SubmissionReceipt,
} from './types/civic';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [citizen, setCitizen] = useState<CitizenProfile | null>(() =>
    shouldAutostart()
      ? { name: 'Aarav Kulkarni', phone: '+91 98230 45120', isDemo: true }
      : null
  );
  const [problemText, setProblemText] = useState('');
  const [analysis, setAnalysis] = useState<CivicAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<JourneyStep>(1);
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState<'draft' | 'receipt'>('draft');
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const maxUnlockedStep: JourneyStep = analysis ? 4 : 1;

  const handleOnboardingComplete = (profile: CitizenProfile) => {
    setCitizen(profile);
    setActiveStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalyze = async (text: string) => {
    setIsAnalyzing(true);
    setApiError(null);
    setProblemText(text);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: text, language }),
      });

      const data = (await response.json()) as {
        analysis?: CivicAnalysisResult;
        error?: string;
      };

      if (!response.ok || !data.analysis) {
        throw new Error(
          data.error || 'Could not analyze your civic issue. Please try again.'
        );
      }

      setAnalysis(data.analysis);
      setCheckedDocs({});
      setReceipt(null);
      setActiveStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to reach SamadhanSetu right now. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
  };

  const handleNewIssue = () => {
    setAnalysis(null);
    setProblemText('');
    setCheckedDocs({});
    setReceipt(null);
    setApiError(null);
    setModalOpen(false);
    setActiveStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditIssue = () => {
    setAnalysis(null);
    setApiError(null);
    setActiveStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    setCitizen(null);
    setAnalysis(null);
    setProblemText('');
    setCheckedDocs({});
    setReceipt(null);
    setApiError(null);
    setModalOpen(false);
    setActiveStep(1);
  };

  const scrollToStage = (step: JourneyStep) => {
    setActiveStep(step);
    if (step === 1) {
      setAnalysis(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const idMap: Record<2 | 3 | 4, string> = {
      2: 'stage-2-diagnosis',
      3: 'stage-3-roadmap',
      4: 'stage-4-action',
    };
    const el = document.getElementById(idMap[step]);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleDoc = (index: number) => {
    setCheckedDocs((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
    if (activeStep < 3) {
      setActiveStep(3);
    }
  };

  const handleOpenComplaintModal = () => {
    setActiveStep(4);
    setModalView('draft');
    setModalOpen(true);
  };

  const handleViewReceipt = () => {
    setActiveStep(4);
    setModalView('receipt');
    setModalOpen(true);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <HeaderBar
        language={language}
        citizen={citizen}
        hasAnalysis={Boolean(analysis)}
        onLanguageChange={handleLanguageChange}
        onNewIssue={handleNewIssue}
        onSignOut={handleSignOut}
      />

      <JourneyProgressBar
        language={language}
        activeStep={activeStep}
        maxUnlockedStep={maxUnlockedStep}
        isOnboarded={Boolean(citizen)}
        onStepSelect={scrollToStage}
      />

      <div className="flex-1">
        {!citizen ? (
          <OnboardingScreen
            language={language}
            onLanguageChange={handleLanguageChange}
            onComplete={handleOnboardingComplete}
          />
        ) : !analysis ? (
          <ProblemInputScreen
            language={language}
            citizen={citizen}
            problemText={problemText}
            isAnalyzing={isAnalyzing}
            apiError={apiError}
            onProblemChange={setProblemText}
            onAnalyze={handleAnalyze}
          />
        ) : (
          <CivicResultsView
            language={language}
            problemText={problemText}
            analysis={analysis}
            checkedDocs={checkedDocs}
            receipt={receipt}
            onToggleDoc={handleToggleDoc}
            onEditIssue={handleEditIssue}
            onStepFocus={scrollToStage}
            onOpenComplaintModal={handleOpenComplaintModal}
            onViewReceipt={handleViewReceipt}
          />
        )}
      </div>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            SamadhanSetu · Pune &amp; Maharashtra Citizen Charter Guide
          </span>
          <span>
            Maharashtra Right to Public Services (RTS) Act, 2015
          </span>
        </div>
      </footer>

      {citizen && analysis && (
        <ComplaintDraftModal
          isOpen={modalOpen}
          initialView={modalView}
          language={language}
          citizen={citizen}
          problemText={problemText}
          analysis={analysis}
          existingReceipt={receipt}
          onClose={() => setModalOpen(false)}
          onSubmitted={(newReceipt) => {
            setReceipt(newReceipt);
            setActiveStep(4);
          }}
          onStartNewIssue={handleNewIssue}
        />
      )}
    </div>
  );
}
