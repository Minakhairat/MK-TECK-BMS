import React, { useState, useEffect } from 'react';
import { Language, SystemCategory, Theme } from './types';
import { MKHeader } from './components/MKHeader';
import { MKHero } from './components/MKHero';
import { MKSystemsBento } from './components/MKSystemsBento';
import { MKPackagesEstimator } from './components/MKPackagesEstimator';
import { MKProjectsAndProof } from './components/MKProjectsAndProof';
import { MKSurveyContact } from './components/MKSurveyContact';
import { MKFooter } from './components/MKFooter';
import { AuthModal } from './components/AuthModal';
import { AdminPortalModal } from './components/AdminPortalModal';
import { ClientPortalModal } from './components/ClientPortalModal';
import { ReviewSubmitModal } from './components/ReviewSubmitModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { scrollToSection } from './utils/scroll';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('mkteck_lang');
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {
      // safe fallback
    }
    return 'ar';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('mkteck_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // safe fallback
    }
    return 'light';
  });

  // Survey Pre-fill from Estimator or Systems
  const [prefilledSystem, setPrefilledSystem] = useState<SystemCategory>('bms');
  const [prefilledUnits, setPrefilledUnits] = useState<number | undefined>(undefined);
  const [prefilledTotalEGP, setPrefilledTotalEGP] = useState<number | undefined>(undefined);
  const [prefilledNotes, setPrefilledNotes] = useState<string | undefined>(undefined);

  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isClientOpen, setIsClientOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('mkteck_lang', lang);
    } catch {
      // safe fallback
    }
  }, [lang]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('mkteck_theme', theme);
    } catch {
      // safe fallback
    }
  }, [theme]);

  const handleSelectSystemForSurvey = (system: 'cctv' | 'intercom' | 'bms' | 'smart_software') => {
    setPrefilledSystem(system);
    setPrefilledUnits(undefined);
    setPrefilledTotalEGP(undefined);
    scrollToSection('contact');
  };

  const handleBookWithEstimate = (
    system: SystemCategory,
    units: number,
    totalEGP: number,
    notes: string
  ) => {
    setPrefilledSystem(system);
    setPrefilledUnits(units);
    setPrefilledTotalEGP(totalEGP);
    setPrefilledNotes(notes);
    scrollToSection('contact');
  };

  return (
    <div
      className={`min-h-screen bg-white dark:bg-[#0B1D2E] text-[#102A43] dark:text-white font-brand selection:bg-[#00B4D8] selection:text-[#102A43] transition-colors ${
        lang === 'ar' ? 'dir-rtl' : 'dir-ltr'
      }`}
    >
      <MKHeader
        lang={lang}
        onRequestSurvey={() => scrollToSection('contact')}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAdminPortal={() => setIsAdminOpen(true)}
        onOpenClientPortal={() => setIsClientOpen(true)}
      />

      <main>
        <MKHero
          lang={lang}
          theme={theme}
          onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenAdminPortal={() => setIsAdminOpen(true)}
          onOpenClientPortal={() => setIsClientOpen(true)}
          onRequestSurvey={() => scrollToSection('contact')}
        />

        <MKSystemsBento
          lang={lang}
          onSelectSystemForSurvey={handleSelectSystemForSurvey}
        />

        <MKPackagesEstimator
          lang={lang}
          onBookWithEstimate={handleBookWithEstimate}
        />

        <MKProjectsAndProof
          lang={lang}
          onOpenReviewModal={() => setIsReviewOpen(true)}
          onRequireAuthForReview={() => setIsAuthOpen(true)}
        />

        <MKSurveyContact
          lang={lang}
          prefilledSystem={prefilledSystem}
          prefilledUnits={prefilledUnits}
          prefilledTotalEGP={prefilledTotalEGP}
          prefilledNotes={prefilledNotes}
        />
      </main>

      <MKFooter lang={lang} onOpenAuth={() => setIsAuthOpen(true)} />

      <AuthModal isOpen={isAuthOpen} lang={lang} onClose={() => setIsAuthOpen(false)} />
      <AdminPortalModal isOpen={isAdminOpen} lang={lang} onClose={() => setIsAdminOpen(false)} />
      <ClientPortalModal isOpen={isClientOpen} lang={lang} onClose={() => setIsClientOpen(false)} />
      <ReviewSubmitModal isOpen={isReviewOpen} lang={lang} onClose={() => setIsReviewOpen(false)} />
      <OfflineIndicator lang={lang} />
    </div>
  );
}
