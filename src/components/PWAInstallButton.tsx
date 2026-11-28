import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Smartphone, Share, PlusSquare, X, Monitor } from 'lucide-react';
import { Language } from '../types';
import { MK_IMAGES } from '../data/mkContent';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'header' | 'drawer' | 'footer';
  className?: string;
  onActionComplete?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'header',
  className = '',
  onActionComplete,
}) => {
  const isAr = lang === 'ar';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onActionComplete?.();
      return;
    }
    setShowGuide(true);
  };

  const buttonClasses =
    variant === 'drawer'
      ? 'w-full px-4 py-3 text-sm font-bold rounded-lg border border-[#00B4D8]/60 text-[#00B4D8] hover:bg-[#00B4D8]/10 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer'
      : variant === 'footer'
      ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#00B4D8]/15 border border-[#00B4D8]/50 hover:bg-[#00B4D8] hover:text-[#102A43] text-[#00B4D8] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0'
      : 'hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={className ? `${buttonClasses} ${className}` : buttonClasses}
      >
        <Download className="w-3.5 h-3.5 text-[#00B4D8] shrink-0" />
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>
          {isAr ? 'تثبيت التطبيق' : 'Install App'}
        </span>
        {variant === 'header' && (
          <span className="sm:hidden">{isAr ? 'تطبيق' : 'App'}</span>
        )}
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] bg-[#102A43]/80 backdrop-blur-xs flex items-center justify-center p-4"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#0B1D2E] text-[#102A43] dark:text-white border border-slate-200 dark:border-slate-700 shadow-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={MK_IMAGES.logo}
                    alt="MK-Teck"
                    className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-700 object-cover shrink-0"
                  />
                  <div>
                    <h3 className="text-base font-bold">
                      {isAr ? 'تثبيت تطبيق MK-Teck (PWA)' : 'Install MK-Teck App (PWA)'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-300">
                      {isAr
                        ? 'تشغيل سريع بأيقونة مستقلة على الموبايل والكمبيوتر'
                        : 'Launch natively with a standalone icon on mobile & desktop'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close"
                  className="p-1.5 text-slate-400 hover:text-[#102A43] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isIOS ? (
                <div className="p-4 rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 font-bold text-[#00B4D8]">
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>{isAr ? 'خطوات التثبيت على iPhone و iPad:' : 'Install on iPhone / iPad:'}</span>
                  </div>
                  <p className="flex items-center gap-2">
                    <Share className="w-4 h-4 text-[#00B4D8] shrink-0" />
                    <span>
                      {isAr
                        ? '1. افتح الرابط في Safari واضغط على زر المشاركة (Share).'
                        : '1. Open in Safari and tap the Share button.'}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <PlusSquare className="w-4 h-4 text-[#00B4D8] shrink-0" />
                    <span>
                      {isAr
                        ? '2. اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).'
                        : '2. Scroll and tap "Add to Home Screen".'}
                    </span>
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] space-y-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 font-bold text-[#00B4D8]">
                    <Monitor className="w-4 h-4 shrink-0" />
                    <span>
                      {isAr
                        ? 'تثبيت البرنامج على الكمبيوتر أو الأندرويد:'
                        : 'Install on Desktop or Android:'}
                    </span>
                  </div>
                  <ul className="space-y-2 text-slate-700 dark:text-slate-200 leading-relaxed">
                    <li>
                      {isAr
                        ? '• على الكمبيوتر (Chrome / Edge): اضغط على أيقونة التثبيت الموجودة يمين شريط العنوان أو من قائمة المتصفح اختر "تثبيت MK-Teck".'
                        : '• Desktop (Chrome / Edge): Click the Install icon in the address bar or open browser menu → "Install MK-Teck".'}
                    </li>
                    <li>
                      {isAr
                        ? '• على الأندرويد (Chrome): افتح القائمة (⋮) أعلى المتصفح ثم اختر "تثبيت التطبيق" أو "الإضافة إلى الشاشة الرئيسية".'
                        : '• Android (Chrome): Tap the menu (⋮) and choose "Install app" or "Add to Home screen".'}
                    </li>
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowGuide(false);
                  onActionComplete?.();
                }}
                className="w-full py-2.5 px-4 bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43] font-bold text-xs rounded-lg cursor-pointer"
              >
                {isAr ? 'حسناً' : 'Got it'}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
