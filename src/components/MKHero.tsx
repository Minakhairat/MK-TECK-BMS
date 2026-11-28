import React, { useState } from 'react';
import {
  Globe,
  Sun,
  Moon,
  ShieldCheck,
  UserCheck,
  ArrowUpRight,
  ArrowUpLeft,
  Building2,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { Language, Theme } from '../types';
import { MK_CONTACT, MK_IMAGES } from '../data/mkContent';
import { useAuth } from '../context/AuthContext';
import { scrollToSection } from '../utils/scroll';
import { UserAvatar } from './UserAvatar';

interface MKHeroProps {
  lang: Language;
  theme: Theme;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onOpenAdminPortal: () => void;
  onOpenClientPortal: () => void;
  onRequestSurvey: () => void;
}

export const MKHero: React.FC<MKHeroProps> = ({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onOpenAuth,
  onOpenAdminPortal,
  onOpenClientPortal,
  onRequestSurvey,
}) => {
  const { user, isAdmin, logout } = useAuth();
  const [imgError, setImgError] = useState(false);

  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowUpLeft : ArrowUpRight;

  const pillars = isAr
    ? [
        { title: 'توريد أجهزة أصلية', detail: 'كاميرات، إنتركم، ولوحات BMS بضمان معتمد' },
        { title: 'تركيب وتأسيس احترافي', detail: 'تمديد كابلات مخفية وراكات شبكات منظمة' },
        { title: 'برمجة أنظمة BMS', detail: 'تحكم مركزي في التكييف والإضاءة والطاقة' },
        { title: 'منصات برمجية مستقلة', detail: 'برامج خاصة لإدارة العمارات ومصروفات السكان' },
      ]
    : [
        { title: 'OEM Hardware Supply', detail: 'Certified CCTV, Intercom & BMS controllers' },
        { title: 'Turnkey Installation', detail: 'Concealed cabling, conduits & dressed racks' },
        { title: 'BMS Commissioning', detail: 'Centralized HVAC, lighting & energy control' },
        { title: 'Standalone Software', detail: 'Dedicated building & resident expense apps' },
      ];

  return (
    <section id="top" className="bg-[#102A43] text-white border-b border-white/10 safe-x">
      {/* Compact Utility Bar inside Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-2.5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 text-xs text-slate-300 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-medium">
          <span>{isAr ? 'منصات MK-Teck الهندسية' : 'MK-Teck Engineering Platforms'}</span>
          <span aria-hidden="true">·</span>
          <a
            href={MK_CONTACT.telHref}
            className="inline-flex items-center gap-1 text-[#00B4D8] hover:underline font-tech"
            dir="ltr"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{MK_CONTACT.phoneDisplay}</span>
          </a>
          <a
            href={MK_CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-slate-200 hover:text-[#00B4D8] transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#00B4D8]" />
            <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
          >
            <Globe className="w-3.5 h-3.5 text-[#00B4D8]" />
            <span>{isAr ? 'English' : 'العربية'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isAr ? 'تبديل المظهر' : 'Toggle theme'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
          >
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5 text-[#00B4D8]" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-[#00B4D8]" />
            )}
            <span className="hidden sm:inline">
              {theme === 'light' ? (isAr ? 'داكن' : 'Dark') : isAr ? 'فاتح' : 'Light'}
            </span>
          </button>

          {user ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-2 py-1 rounded-md bg-white/10 border border-white/15">
                <UserAvatar user={user} size="xs" />
                <span className="text-xs font-semibold text-white max-w-[140px] truncate">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
              </div>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={onOpenAdminPortal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#00B4D8] text-[#102A43] font-bold hover:bg-[#38C9E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isAr ? 'لوحة الإدارة' : 'Admin Portal'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenClientPortal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#00B4D8] text-[#102A43] font-bold hover:bg-[#38C9E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{isAr ? 'بوابة العميل' : 'Client Portal'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              >
                {isAr ? 'خروج' : 'Sign Out'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#00B4D8]/60 text-[#00B4D8] hover:bg-[#00B4D8] hover:text-[#102A43] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isAr ? 'بوابة الإدارة والعملاء' : 'Admin & Client Login'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Hero Split */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-[#00B4D8] mb-3 tracking-wide">
              {isAr
                ? 'منصات MK-Teck · أنظمة إدارة المباني الذكية BMS'
                : 'MK-Teck Platforms · Building Management Systems'}
            </p>

            <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.2] text-white mb-4 sm:mb-5">
              {isAr
                ? 'توريد وتركيب أنظمة التيار الخفيف وحلول BMS المتكاملة للمباني'
                : 'Turnkey Low-Current Engineering, BMS Automation & Smart Building Tech'}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl mb-7 sm:mb-8">
              {isAr
                ? 'نوفر للمباني الإدارية، الكمبوندات، والعمارات السكنية منظومة متكاملة تبدأ من توريد وتركيب كاميرات المراقبة والإنتركم الشبكي والتحكم في الدخول، وصولاً إلى أنظمة BMS وتطوير منصات برمجية منفصلة لإدارة مصروفات العمارة والسكان.'
                : 'From hardware supply and concealed cabling to full commissioning: IP CCTV, video intercom, access gates, BACnet BMS automation, and dedicated standalone software platforms for building & resident expense management.'}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
              <button
                type="button"
                onClick={onRequestSurvey}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 py-3.5 bg-[#00B4D8] text-[#102A43] font-bold text-sm rounded-lg hover:bg-[#38C9E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>{isAr ? 'احجز معاينة هندسية' : 'Schedule Site Survey'}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('packages')}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-3.5 bg-white/10 hover:bg-white/15 text-white font-semibold text-sm rounded-lg border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>{isAr ? 'حاسبة الأسعار والباقات' : 'Price Estimator & Packages'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-full min-h-[240px] sm:min-h-[320px] lg:min-h-[400px] aspect-[16/10] lg:aspect-auto rounded-xl overflow-hidden border border-white/15 bg-[#0B1D2E]">
              {!imgError ? (
                <img
                  src={MK_IMAGES.hero}
                  alt={
                    isAr
                      ? 'غرفة تحكم أنظمة إدارة المباني الذكية BMS من MK-Teck'
                      : 'MK-Teck Smart Building Management System control lobby'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#102A43] to-[#0B1D2E]">
                  <Building2 className="w-12 h-12 text-[#00B4D8] mb-3" />
                  <p className="font-bold text-white">MK-Teck BMS Control Architecture</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#102A43]/90 via-[#102A43]/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-100">
                <span className="font-semibold">
                  {isAr ? 'هندسة وتنفيذ متكامل' : 'End-to-End Engineering'}
                </span>
                <span className="text-slate-300">
                  {isAr ? 'توريد · تركيب · برمجة · صيانة' : 'Supply · Install · Commission · SLA'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Engineering Pillars Strip (Zero fake stats) */}
        <div className="mt-10 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="text-sm font-bold text-[#00B4D8]">{item.title}</div>
              <div className="text-xs sm:text-sm text-slate-200 leading-snug">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
