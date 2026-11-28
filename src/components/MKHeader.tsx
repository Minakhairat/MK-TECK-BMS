import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Language } from '../types';
import { scrollToSection } from '../utils/scroll';

interface MKHeaderProps {
  lang: Language;
  onRequestSurvey: () => void;
}

export const MKHeader: React.FC<MKHeaderProps> = ({ lang, onRequestSurvey }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems =
    lang === 'ar'
      ? [
          { id: 'systems', label: 'الأنظمة' },
          { id: 'bms-software', label: 'BMS والحلول' },
          { id: 'packages', label: 'الباقات' },
          { id: 'projects', label: 'سابقة الأعمال' },
          { id: 'contact', label: 'تواصل معنا' },
        ]
      : [
          { id: 'systems', label: 'Systems' },
          { id: 'bms-software', label: 'BMS & Tech' },
          { id: 'packages', label: 'Packages' },
          { id: 'projects', label: 'Portfolio' },
          { id: 'contact', label: 'Contact' },
        ];

  const handleNav = (id: string) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#102A43] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-latin text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00B4D8]"
        >
          MK-Teck
        </a>

        {/* Zone 2: 5 concise single-line links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="hover:text-[#00B4D8] hover:underline underline-offset-8 decoration-[#00B4D8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestSurvey}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-bold bg-[#00B4D8] text-[#102A43] rounded-lg hover:bg-[#38C9E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {lang === 'ar' ? 'اطلب معاينة' : 'Request Survey'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={lang === 'ar' ? 'فتح القائمة' : 'Toggle menu'}
            className="md:hidden p-2.5 text-white hover:text-[#00B4D8] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#102A43] border-t border-white/10 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="w-full text-start px-3 py-2.5 text-sm font-medium text-slate-100 hover:bg-white/10 rounded-lg transition-colors"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onRequestSurvey();
            }}
            className="w-full mt-2 px-4 py-3 text-sm font-bold bg-[#00B4D8] text-[#102A43] rounded-lg"
          >
            {lang === 'ar' ? 'اطلب معاينة هندسية' : 'Request Site Survey'}
          </button>
        </div>
      )}
    </header>
  );
};
