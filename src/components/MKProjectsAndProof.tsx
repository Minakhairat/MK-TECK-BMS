import React, { useState, useEffect } from 'react';
import { Star, MessageSquarePlus, Building2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Language, MKReview, PortfolioItem } from '../types';
import { EXECUTION_WORKFLOW_STEPS } from '../data/mkContent';
import { subscribePublicPortfolio, subscribePublicReviews } from '../services/mkTeckService';
import { useAuth } from '../context/AuthContext';

interface MKProjectsAndProofProps {
  lang: Language;
  onOpenReviewModal: () => void;
  onRequireAuthForReview: () => void;
}

export const MKProjectsAndProof: React.FC<MKProjectsAndProofProps> = ({
  lang,
  onOpenReviewModal,
  onRequireAuthForReview,
}) => {
  const isAr = lang === 'ar';
  const { user } = useAuth();
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState<Record<string, number>>({});
  const [reviews, setReviews] = useState<MKReview[]>([]);

  useEffect(() => {
    const unsubPortfolio = subscribePublicPortfolio((items) => setPortfolioItems(items));
    const unsubReviews = subscribePublicReviews((items) => setReviews(items));
    return () => {
      unsubPortfolio();
      unsubReviews();
    };
  }, []);

  const cycleImage = (itemId: string, total: number, delta: number) => {
    if (total <= 1) return;
    setActiveImageIdx((prev) => {
      const curr = prev[itemId] || 0;
      const next = (curr + delta + total) % total;
      return { ...prev, [itemId]: next };
    });
  };

  const categoryLabel = (cat: PortfolioItem['systemCategory']) => {
    const map: Record<PortfolioItem['systemCategory'], { ar: string; en: string }> = {
      cctv: { ar: 'كاميرات مراقبة CCTV', en: 'IP Surveillance' },
      intercom: { ar: 'إنتركم ودخول ذكي', en: 'Intercom & Access' },
      bms: { ar: 'إدارة مباني BMS', en: 'BMS Automation' },
      full_low_current: { ar: 'تيار خفيف متكامل', en: 'Full Low-Current' },
      smart_software: { ar: 'منصة برمجية للمبنى', en: 'Building Software' },
    };
    return isAr ? map[cat].ar : map[cat].en;
  };

  return (
    <section
      id="projects"
      className="py-12 sm:py-16 lg:py-20 bg-[#F1F5F9] dark:bg-[#102A43] text-[#102A43] dark:text-white border-b border-slate-200 dark:border-slate-700 safe-x"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Real Admin-Managed Portfolio Showcase (سابقة الأعمال) */}
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-bold text-[#00B4D8] mb-2">
            {isAr ? '04. سابقة الأعمال المنفذة' : '04. Completed Portfolio'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
            {isAr
              ? 'مشاريع تم توريدها وتشغيلها بواسطة مهندسي MK-Teck'
              : 'Commissioned Low-Current & BMS Installations'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isAr
              ? 'نماذج حقيقية من مواقعنا المنفذة بالصور والتوصيف الهندسي مباشرة من إدارة الشركة.'
              : 'Verified installations with site photography and technical scope published directly by MK-Teck.'}
          </p>
        </div>

        {portfolioItems.length === 0 ? (
          <div className="mb-16 p-8 rounded-xl bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 text-center">
            <Building2 className="w-8 h-8 text-[#00B4D8] mx-auto mb-2" />
            <p className="text-sm font-semibold mb-1">
              {isAr
                ? 'لم يتم نشر مشاريع في سابقة الأعمال بعد'
                : 'No portfolio installations published yet'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              {isAr
                ? 'تُضاف صور وتفاصيل سابقة الأعمال مباشرة من لوحة الإدارة لتظهر للعملاء هنا.'
                : 'Completed site photos and project descriptions are published directly from the Admin Portal.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {portfolioItems.map((item) => {
              const images = item.images || [];
              const currentIdx = Math.min(activeImageIdx[item.id] || 0, Math.max(0, images.length - 1));
              const currentImg = images[currentIdx];

              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#102A43] overflow-hidden">
                    {currentImg ? (
                      <img
                        src={currentImg}
                        alt={isAr ? item.titleAr : item.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#00B4D8] p-6 text-center">
                        <Building2 className="w-10 h-10 mb-2" />
                        <span className="text-xs text-slate-300">
                          {isAr ? item.titleAr : item.titleEn}
                        </span>
                      </div>
                    )}

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => cycleImage(item.id, images.length, -1)}
                          aria-label="Previous image"
                          className="absolute top-1/2 -translate-y-1/2 start-2 p-1.5 rounded-full bg-[#102A43]/75 text-white hover:bg-[#00B4D8] hover:text-[#102A43] transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                        </button>
                        <button
                          type="button"
                          onClick={() => cycleImage(item.id, images.length, 1)}
                          aria-label="Next image"
                          className="absolute top-1/2 -translate-y-1/2 end-2 p-1.5 rounded-full bg-[#102A43]/75 text-white hover:bg-[#00B4D8] hover:text-[#102A43] transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                        </button>
                        <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5">
                          {images.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              aria-label={`Photo ${idx + 1}`}
                              onClick={() =>
                                setActiveImageIdx((prev) => ({ ...prev, [item.id]: idx }))
                              }
                              className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                                idx === currentIdx ? 'bg-[#00B4D8]' : 'bg-white/50'
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-xs text-[#00B4D8] font-semibold mb-1.5">
                        {categoryLabel(item.systemCategory)}
                        {(isAr ? item.locationAr : item.locationEn)
                          ? ` · ${isAr ? item.locationAr : item.locationEn}`
                          : ''}
                        {item.completionDate ? ` · ${item.completionDate}` : ''}
                      </div>
                      <h3 className="text-lg font-bold mb-2">
                        {isAr ? item.titleAr : item.titleEn}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {isAr ? item.descriptionAr : item.descriptionEn}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Execution Methodology */}
        <div className="max-w-3xl mb-8">
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            {isAr
              ? 'منهجية التنفيذ من المعاينة حتى التسليم والضمان'
              : 'From Site Survey to Certified Handover & Support'}
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
          {EXECUTION_WORKFLOW_STEPS.map((item) => (
            <article
              key={item.step}
              className="bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 rounded-xl p-6"
            >
              <div className="font-tech text-xs font-bold text-[#00B4D8] mb-2">{item.step}</div>
              <h4 className="text-lg font-bold mb-2">{isAr ? item.titleAr : item.titleEn}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr ? item.descAr : item.descEn}
              </p>
            </article>
          ))}
        </div>

        {/* Verified Client Reviews */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold">
              {isAr ? 'تقييمات عملاء MK-Teck' : 'Verified Client Reviews'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {isAr
                ? 'آراء العملاء الحقيقية بعد التسليم والتشغيل.'
                : 'Authentic feedback submitted by clients after project handover.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => (user ? onOpenReviewModal() : onRequireAuthForReview())}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43] text-xs font-bold rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{isAr ? 'أضف تقييم مشروعك' : 'Submit Client Review'}</span>
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {isAr
                ? 'لا توجد تقييمات معتمدة حتى الآن. كن أول عميل يضيف تقييمه بعد تسجيل الدخول.'
                : 'No published reviews yet. Sign in to submit the first client review.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 rounded-xl p-6"
              >
                <div className="flex items-center gap-1 text-[#00B4D8] mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < rev.rating ? 'fill-[#00B4D8]' : 'opacity-25'}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-4">
                  “{rev.comment}”
                </p>
                <div className="text-xs">
                  <div className="font-bold">{rev.authorName}</div>
                  {rev.organization && (
                    <div className="text-slate-500 dark:text-slate-400">{rev.organization}</div>
                  )}
                </div>
                {rev.adminReply && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-[#00B4D8]">MK-Teck: </span>
                    {rev.adminReply}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
