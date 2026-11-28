import React, { useState } from 'react';
import { X, ShieldCheck, LogIn } from 'lucide-react';
import { Language } from '../types';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, lang, onClose }) => {
  const isAr = lang === 'ar';
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg.includes('unauthorized-domain')
          ? isAr
            ? 'الدومين الحالي غير مضاف في Authorized Domains داخل Firebase.'
            : 'Current domain is not in Firebase Authorized Domains.'
          : isAr
          ? 'تعذر تسجيل الدخول عبر Google. يرجى المحاولة مجدداً.'
          : 'Google sign-in failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-white dark:bg-[#102A43] text-[#102A43] dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl p-6 sm:p-8 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="p-2 rounded-lg text-slate-500 hover:text-[#102A43] dark:hover:text-white absolute top-4 end-4 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <ShieldCheck className="w-6 h-6 text-[#00B4D8]" />
          <span className="font-latin font-extrabold text-lg">MK-Teck Portal</span>
        </div>

        <h2 className="text-xl font-bold mb-2">
          {isAr ? 'تسجيل الدخول لبوابة الإدارة والعملاء' : 'Sign in to MK-Teck Portal'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          {isAr
            ? 'سجل الدخول بحساب Google المعتمد للوصول إلى لوحة إدارة MK-Teck أو متابعة مشاريعك وفواتيرك.'
            : 'Sign in with your verified Google account to access the Admin Workspace or track your project deliverables & invoices.'}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-200">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3.5 px-5 bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43] font-bold text-sm rounded-lg hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>
            {loading
              ? isAr
                ? 'جارٍ التحقق...'
                : 'Authenticating...'
              : isAr
              ? 'المتابعة باستخدام Google'
              : 'Continue with Google'}
          </span>
        </button>
      </div>
    </div>
  );
};
