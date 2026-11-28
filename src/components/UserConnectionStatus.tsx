import React from 'react';
import { Language } from '../types';
import { useAuth } from '../context/AuthContext';

interface UserConnectionStatusProps {
  lang: Language;
  onOpenAuth?: () => void;
  onOpenPortal?: () => void;
}

export const UserConnectionStatus: React.FC<UserConnectionStatusProps> = ({
  lang,
  onOpenAuth,
  onOpenPortal,
}) => {
  const { user, loading } = useAuth();
  const isAr = lang === 'ar';
  const isConnected = Boolean(user);

  const label = loading
    ? isAr
      ? 'تحقق...'
      : 'Checking...'
    : isConnected
    ? isAr
      ? 'متصل'
      : 'Online'
    : isAr
    ? 'غير متصل'
    : 'Offline';

  const handleClick = () => {
    if (loading) return;
    if (isConnected) {
      onOpenPortal?.();
    } else {
      onOpenAuth?.();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-label={
        isConnected
          ? `${label}${user?.email ? ` (${user.email})` : ''}`
          : label
      }
      title={
        isConnected
          ? user?.email || label
          : isAr
          ? 'اضغط لتسجيل الدخول'
          : 'Click to sign in'
      }
      className={`inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[10px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[34px] sm:min-h-[40px] cursor-pointer disabled:opacity-70 ${
        isConnected
          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/25'
          : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/15 hover:text-white'
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 ${
          loading
            ? 'bg-amber-400 animate-pulse'
            : isConnected
            ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
            : 'bg-slate-400'
        }`}
      />
      <span>{label}</span>
    </button>
  );
};
