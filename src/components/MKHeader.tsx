import React, { useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import { Language } from '../types';
import { scrollToSection } from '../utils/scroll';
import { MK_IMAGES } from '../data/mkContent';
import { useAuth } from '../context/AuthContext';
import { PWAInstallButton } from './PWAInstallButton';
import { UserAvatar } from './UserAvatar';
import { UserConnectionStatus } from './UserConnectionStatus';

interface MKHeaderProps {
  lang: Language;
  onRequestSurvey: () => void;
  onOpenAuth?: () => void;
  onOpenAdminPortal?: () => void;
  onOpenClientPortal?: () => void;
}

export const MKHeader: React.FC<MKHeaderProps> = ({
  lang,
  onRequestSurvey,
  onOpenAuth,
  onOpenAdminPortal,
  onOpenClientPortal,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();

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

  const handleOpenPortal = () => {
    setMobileOpen(false);
    if (isAdmin) {
      onOpenAdminPortal?.();
    } else {
      onOpenClientPortal?.();
    }
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || '';

  return (
    <header className="sticky top-0 z-40 bg-[#102A43] text-white border-b border-white/10 safe-top safe-x">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-4 lg:gap-6">
        {/* Zone 1: Brand icon + wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1.5 sm:gap-2.5 font-latin text-sm sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00B4D8] min-h-[38px]"
        >
          <img
            src={MK_IMAGES.logo}
            alt="MK-Teck"
            className="w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg border border-white/20 object-cover shrink-0"
          />
          <span>MK-Teck</span>
        </a>

        {/* Zone 2: Desktop navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-200">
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

        {/* Zone 3: Connection Status + User Avatar + PWA Install + Always-visible CTA + Menu */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <UserConnectionStatus
            lang={lang}
            onOpenAuth={onOpenAuth}
            onOpenPortal={handleOpenPortal}
          />

          {user && (
            <button
              type="button"
              onClick={handleOpenPortal}
              title={user.email || displayName}
              className="inline-flex items-center gap-1.5 p-0.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors shrink-0 cursor-pointer min-h-[34px] sm:min-h-[40px]"
            >
              <UserAvatar user={user} size="xs" className="sm:w-7 sm:h-7" />
              <span className="hidden md:inline text-xs font-semibold max-w-[110px] truncate">
                {displayName}
              </span>
            </button>
          )}

          <PWAInstallButton lang={lang} variant="header" />

          <button
            type="button"
            onClick={onRequestSurvey}
            className="inline-flex items-center justify-center px-2 sm:px-4 lg:px-5 py-1.5 sm:py-2.5 text-[11px] sm:text-xs font-bold bg-[#00B4D8] text-[#102A43] rounded-lg hover:bg-[#38C9E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] sm:min-h-[40px]"
          >
            {lang === 'ar' ? 'اطلب معاينة' : 'Request Survey'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={lang === 'ar' ? 'فتح القائمة' : 'Toggle menu'}
            className="lg:hidden p-1.5 text-white hover:text-[#00B4D8] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#102A43] border-t border-white/10 px-4 py-4 space-y-3">
          {user && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white/10 border border-white/15">
              <button
                type="button"
                onClick={handleOpenPortal}
                className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer"
              >
                <UserAvatar user={user} size="md" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{displayName}</div>
                  <div className="text-[11px] text-slate-300 font-tech truncate">{user.email}</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                aria-label={lang === 'ar' ? 'خروج' : 'Sign Out'}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className="w-full text-start px-3 py-2.5 text-sm font-medium text-slate-100 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <PWAInstallButton
              lang={lang}
              variant="drawer"
              onActionComplete={() => setMobileOpen(false)}
            />
            {!user && onOpenAuth ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth();
                }}
                className="w-full px-4 py-3 text-sm font-bold border border-[#00B4D8]/60 text-[#00B4D8] rounded-lg cursor-pointer"
              >
                {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestSurvey();
              }}
              className="w-full px-4 py-3 text-sm font-bold bg-[#00B4D8] text-[#102A43] rounded-lg cursor-pointer sm:col-span-2"
            >
              {lang === 'ar' ? 'اطلب معاينة هندسية' : 'Request Site Survey'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
