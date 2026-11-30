import React from 'react';
import { Phone, MessageCircle, Instagram, Facebook } from 'lucide-react';
import { Language } from '../types';
import { MK_CONTACT, MK_IMAGES } from '../data/mkContent';
import { scrollToSection } from '../utils/scroll';
import { PWAInstallButton } from './PWAInstallButton';

interface MKFooterProps {
  lang: Language;
  onOpenAuth: () => void;
}

export const MKFooter: React.FC<MKFooterProps> = ({ lang, onOpenAuth }) => {
  const isAr = lang === 'ar';

  return (
    <footer className="bg-[#102A43] text-slate-300 border-t border-white/10 safe-bottom safe-x">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2.5 font-latin text-lg font-extrabold text-white mb-2">
            <img
              src={MK_IMAGES.logo}
              alt="MK-Teck"
              className="w-8 h-8 rounded-lg border border-white/20 object-cover shrink-0"
            />
            <span>MK-Teck</span>
          </div>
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
            <a
              href={MK_CONTACT.instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#00B4D8]"
            >
              <Instagram className="w-3.5 h-3.5 text-[#00B4D8]" />
              <span className="font-tech" dir="ltr">@{MK_CONTACT.instagramHandle}</span>
            </a>
            <a
              href={MK_CONTACT.facebookHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#00B4D8]"
            >
              <Facebook className="w-3.5 h-3.5 text-[#00B4D8]" />
              <span>{isAr ? 'فيسبوك' : 'Facebook'}</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs">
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
          <PWAInstallButton lang={lang} variant="footer" />
        </div>
      </div>
      <div className="border-t border-white/10 py-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>© {new Date().getFullYear()} MK-Teck Platforms. All rights reserved.</span>
        <span className="font-tech">{MK_CONTACT.email}</span>
      </div>
    </footer>
  );
};
