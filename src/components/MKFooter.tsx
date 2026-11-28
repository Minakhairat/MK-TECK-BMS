import React from 'react';
import { Download, Phone, MessageCircle } from 'lucide-react';
import { Language } from '../types';
import { MK_CONTACT } from '../data/mkContent';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { scrollToSection } from '../utils/scroll';

interface MKFooterProps {
  lang: Language;
  onOpenAuth: () => void;
}

export const MKFooter: React.FC<MKFooterProps> = ({ lang, onOpenAuth }) => {
  const isAr = lang === 'ar';
  const { canInstall, promptInstall } = usePWAInstall();

  return (
    <footer className="bg-[#102A43] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="font-latin text-lg font-extrabold text-white mb-1">MK-Teck</div>
          <p className="text-xs text-slate-300 mb-2">
            {isAr
              ? 'أنظمة التيار الخفيف · إدارة المباني الذكية BMS · حلول برمجية مستقلة للمباني'
              : 'Low-Current Engineering · Building Management Systems (BMS) · Smart Building Software'}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href={MK_CONTACT.telHref}
              className="inline-flex items-center gap-1.5 text-[#00B4D8] hover:underline font-tech"
              dir="ltr"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{MK_CONTACT.phoneDisplay}</span>
            </a>
            <a
              href={MK_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#00B4D8]"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#00B4D8]" />
              <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <button
            type="button"
            onClick={() => scrollToSection('systems')}
            className="hover:text-[#00B4D8] transition-colors cursor-pointer"
          >
            {isAr ? 'الأنظمة' : 'Systems'}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('bms-software')}
            className="hover:text-[#00B4D8] transition-colors cursor-pointer"
          >
            {isAr ? 'BMS والحلول' : 'BMS & Tech'}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('packages')}
            className="hover:text-[#00B4D8] transition-colors cursor-pointer"
          >
            {isAr ? 'الباقات والحاسبة' : 'Packages & Calculator'}
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-[#00B4D8] font-semibold hover:underline cursor-pointer"
          >
            {isAr ? 'بوابة الإدارة والعملاء' : 'Admin & Client Portal'}
          </button>
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#00B4D8]" />
              <span>{isAr ? 'تثبيت التطبيق' : 'Install App'}</span>
            </button>
          )}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>© {new Date().getFullYear()} MK-Teck Platforms. All rights reserved.</span>
        <span className="font-tech">{MK_CONTACT.email}</span>
      </div>
    </footer>
  );
};
