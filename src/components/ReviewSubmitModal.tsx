import React, { useState } from 'react';
import { X, Star, CheckCircle2 } from 'lucide-react';
import { Language, SystemCategory } from '../types';
import { submitReview } from '../services/mkTeckService';
import { useAuth } from '../context/AuthContext';

interface ReviewSubmitModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const ReviewSubmitModal: React.FC<ReviewSubmitModalProps> = ({
  isOpen,
  lang,
  onClose,
}) => {
  const isAr = lang === 'ar';
  const { user } = useAuth();

  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [organization, setOrganization] = useState('');
  const [systemCategory, setSystemCategory] = useState<SystemCategory>('bms');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!authorName.trim() || comment.trim().length < 5) {
      setError(isAr ? 'يرجى كتابة الاسم والتقييم.' : 'Please enter your name and review.');
      return;
    }
    setSubmitting(true);
    try {
      await submitReview({
        authorName,
        organization: organization || undefined,
        systemCategory,
        rating,
        comment,
      });
      setDone(true);
      setComment('');
    } catch (err) {
      console.error(err);
      setError(isAr ? 'تعذر إرسال التقييم.' : 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-white dark:bg-[#102A43] text-[#102A43] dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl p-6 sm:p-8 relative">
        <button
          type="button"
          onClick={() => {
            setDone(false);
            onClose();
          }}
          aria-label="Close"
          className="p-2 text-slate-500 hover:text-[#102A43] dark:hover:text-white absolute top-4 end-4 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {done ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#00B4D8] mx-auto" />
            <h3 className="text-lg font-bold">
              {isAr ? 'تم استلام تقييمك بنجاح' : 'Review Submitted'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {isAr
                ? 'سيظهر تقييمك على الموقع بعد مراجعته واعتماده من إدارة MK-Teck.'
                : 'Your review is queued for moderation and will appear once approved.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                onClose();
              }}
              className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg cursor-pointer"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-xl font-bold">
              {isAr ? 'أضف تقييم مشروعك مع MK-Teck' : 'Submit Your Project Review'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">
                  {isAr ? 'الاسم *' : 'Your Name *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={128}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#F1F5F9] dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {isAr ? 'الشركة / العمارة' : 'Organization / Building'}
                </label>
                <input
                  type="text"
                  maxLength={150}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#F1F5F9] dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">
                  {isAr ? 'النظام المنفذ' : 'System Delivered'}
                </label>
                <select
                  value={systemCategory}
                  onChange={(e) => setSystemCategory(e.target.value as SystemCategory)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#F1F5F9] dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                >
                  <option value="bms">BMS</option>
                  <option value="cctv">{isAr ? 'كاميرات مراقبة' : 'CCTV'}</option>
                  <option value="intercom">{isAr ? 'إنتركم ودخول' : 'Intercom & Access'}</option>
                  <option value="full_low_current">{isAr ? 'تيار خفيف متكامل' : 'Full Low-Current'}</option>
                  <option value="smart_software">{isAr ? 'منصة إدارة مباني' : 'Building Software'}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {isAr ? 'التقييم' : 'Rating'}
                </label>
                <div className="flex items-center gap-1.5 py-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? 'text-[#00B4D8] fill-[#00B4D8]' : 'text-slate-400'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                {isAr ? 'رأيك في الخدمة والتركيب *' : 'Review Comment *'}
              </label>
              <textarea
                rows={3}
                required
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F1F5F9] dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
              />
            </div>

            {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#00B4D8] text-[#102A43] font-bold text-sm rounded-lg cursor-pointer"
            >
              {submitting ? (isAr ? 'جارٍ الإرسال...' : 'Submitting...') : isAr ? 'إرسال التقييم' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
