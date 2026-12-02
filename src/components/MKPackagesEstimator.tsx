import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  SlidersHorizontal,
  ArrowUpLeft,
  ArrowUpRight,
  Search,
  X,
  Plus,
  Minus,
  RotateCcw,
  Calculator,
} from 'lucide-react';
import {
  CalculatorItem,
  CalculatorItemCategory,
  Language,
  SolutionCategory,
  SolutionPackage,
  SystemCategory,
} from '../types';
import { subscribeCalculatorItems, subscribePackages } from '../services/mkTeckService';

interface MKPackagesEstimatorProps {
  lang: Language;
  onBookWithEstimate: (
    system: SystemCategory,
    units: number,
    totalEGP: number,
    notes: string
  ) => void;
}

export const MKPackagesEstimator: React.FC<MKPackagesEstimatorProps> = ({
  lang,
  onBookWithEstimate,
}) => {
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowUpLeft : ArrowUpRight;

  const [packages, setPackages] = useState<SolutionPackage[]>([]);
  const [calculatorItems, setCalculatorItems] = useState<CalculatorItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | SolutionCategory>('all');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // Dedicated Full-Page Calculator View State
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [calcCategory, setCalcCategory] = useState<'all' | CalculatorItemCategory>('all');
  const [calcSearch, setCalcSearch] = useState('');
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);

  useEffect(() => {
    const unsubPkg = subscribePackages((items) => {
      setPackages(items.filter((p) => p.isActive));
    });
    const unsubCalc = subscribeCalculatorItems((items) => {
      const active = items.filter((item) => item.isActive);
      setCalculatorItems(active);
      setQuantities((prev) => {
        const next: Record<string, number> = { ...prev };
        for (const item of active) {
          if (next[item.id] === undefined) {
            next[item.id] = item.defaultQty ?? 0;
          }
        }
        return next;
      });
    });
    return () => {
      unsubPkg();
      unsubCalc();
    };
  }, []);

  // Lock background scroll & handle ESC while dedicated calculator page is open
  useEffect(() => {
    if (!isCalculatorOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCalculatorOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCalculatorOpen]);

  const filteredPackages = useMemo(() => {
    if (activeCategory === 'all') return packages;
    return packages.filter((p) => p.category === activeCategory);
  }, [packages, activeCategory]);

  const estimate = useMemo(() => {
    const fixedItems = calculatorItems.filter((i) => !i.isPercentOfSubtotal);
    const percentItems = calculatorItems.filter((i) => i.isPercentOfSubtotal);

    const lineDetails: { id: string; label: string; amount: number; qty: number }[] = [];
    let baseSubtotal = 0;
    let totalUnits = 0;

    for (const item of fixedItems) {
      const qty = quantities[item.id] ?? item.defaultQty ?? 0;
      const lineAmount =
        item.inputType === 'toggle'
          ? qty > 0
            ? item.unitPriceEGP
            : 0
          : qty * item.unitPriceEGP;
      baseSubtotal += lineAmount;
      if (qty > 0) {
        totalUnits += item.inputType === 'quantity' ? qty : 1;
        lineDetails.push({
          id: item.id,
          label: `${isAr ? item.nameAr : item.nameEn}${item.inputType === 'quantity' ? ` (×${qty})` : ''}`,
          amount: lineAmount,
          qty,
        });
      }
    }

    let percentTotal = 0;
    for (const item of percentItems) {
      const active = (quantities[item.id] ?? item.defaultQty ?? 0) > 0;
      if (active) {
        const fee = Math.round((baseSubtotal * item.unitPriceEGP) / 100);
        percentTotal += fee;
        lineDetails.push({
          id: item.id,
          label: `${isAr ? item.nameAr : item.nameEn} (${item.unitPriceEGP}%)`,
          amount: fee,
          qty: 1,
        });
      }
    }

    return {
      lineDetails,
      totalUnits,
      total: baseSubtotal + percentTotal,
    };
  }, [calculatorItems, quantities, isAr]);

  const filteredCalculatorItems = useMemo(() => {
    const q = calcSearch.trim().toLowerCase();
    return calculatorItems.filter((item) => {
      if (calcCategory !== 'all' && item.category !== calcCategory) return false;
      if (showSelectedOnly && (quantities[item.id] ?? item.defaultQty ?? 0) <= 0) return false;
      if (q) {
        const matchAr = item.nameAr.toLowerCase().includes(q);
        const matchEn = item.nameEn.toLowerCase().includes(q);
        if (!matchAr && !matchEn) return false;
      }
      return true;
    });
  }, [calculatorItems, calcCategory, calcSearch, showSelectedOnly, quantities]);

  const categories: { id: 'all' | SolutionCategory; labelAr: string; labelEn: string }[] = [
    { id: 'all', labelAr: 'الكل', labelEn: 'All' },
    { id: 'cctv', labelAr: 'كاميرات المراقبة', labelEn: 'CCTV' },
    { id: 'intercom', labelAr: 'الإنتركم والدخول', labelEn: 'Intercom & Access' },
    { id: 'bms', labelAr: 'أنظمة BMS', labelEn: 'BMS' },
    { id: 'smart_software', labelAr: 'منصات المباني', labelEn: 'Building Software' },
  ];

  const calcCategories: {
    id: 'all' | CalculatorItemCategory;
    labelAr: string;
    labelEn: string;
  }[] = [
    { id: 'all', labelAr: 'كل البنود', labelEn: 'All Items' },
    { id: 'cctv', labelAr: 'كاميرات المراقبة', labelEn: 'CCTV' },
    { id: 'intercom', labelAr: 'الإنتركم والدخول', labelEn: 'Intercom' },
    { id: 'bms', labelAr: 'أنظمة BMS', labelEn: 'BMS' },
    { id: 'cabling', labelAr: 'تأسيس وكابلات', labelEn: 'Cabling' },
    { id: 'smart_software', labelAr: 'البرمجيات', labelEn: 'Software' },
    { id: 'sla', labelAr: 'صيانة وإضافات', labelEn: 'SLA & Add-ons' },
  ];

  const handleResetCalculator = () => {
    const resetMap: Record<string, number> = {};
    for (const item of calculatorItems) {
      resetMap[item.id] = 0;
    }
    setQuantities(resetMap);
    setShowSelectedOnly(false);
  };

  const handleConfirmEstimate = () => {
    const notesText = estimate.lineDetails
      .map((l) => `${l.label}: ${l.amount.toLocaleString()} EGP`)
      .join(' | ');
    setIsCalculatorOpen(false);
    onBookWithEstimate(
      'full_low_current',
      estimate.totalUnits,
      estimate.total,
      notesText || (isAr ? 'مقايسة مخصصة' : 'Custom BOQ')
    );
  };

  const qtyItems = filteredCalculatorItems.filter((i) => i.inputType === 'quantity');
  const toggleItems = filteredCalculatorItems.filter((i) => i.inputType === 'toggle');

  return (
    <>
      <section
        id="packages"
        className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-[#0B1D2E] text-[#102A43] dark:text-white border-b border-slate-200 dark:border-slate-800 safe-x"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold text-[#00B4D8] mb-2">
                {isAr ? '03. العروض (BOM) وحاسبة المقايسات' : '03. BOM Package Offers & BOQ Estimator'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {isAr
                  ? 'عروض التوريد والتركيب المفصلة (BOM) وحاسبة الأسعار'
                  : 'Itemized BOM Offers & Live BOQ Calculator'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] dark:bg-[#102A43] rounded-lg border border-slate-200 dark:border-slate-700 w-full md:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-2 text-xs font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                    activeCategory === cat.id
                      ? 'bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43]'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#102A43] dark:hover:text-white'
                  }`}
                >
                  {isAr ? cat.labelAr : cat.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* BOM Offers Grid */}
          {filteredPackages.length === 0 ? (
            <div className="mb-10 p-8 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 text-center">
              <p className="text-sm font-semibold mb-1">
                {isAr
                  ? 'لا توجد عروض منشورة حالياً في هذا القسم'
                  : 'No BOM offers published in this category yet'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {isAr
                  ? 'تُدار العروض والبنود وأسعارها مباشرة من لوحة الإدارة، أو يمكنك فتح حاسبة الأسعار بالأسفل.'
                  : 'BOM offers and pricing sync live from the Admin Portal, or open the price calculator below.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {filteredPackages.map((pkg) => {
                const hasBom = Boolean(pkg.bomItems && pkg.bomItems.length > 0);
                const subtotal =
                  pkg.subtotalEGP !== undefined
                    ? pkg.subtotalEGP
                    : (pkg.bomItems || []).reduce((sum, b) => sum + b.lineTotalEGP, 0);
                const discountPct = pkg.discountPercent || 0;
                const discountAmt =
                  hasBom && discountPct > 0 ? Math.max(0, subtotal - pkg.priceEGP) : 0;

                return (
                  <div
                    key={pkg.id}
                    className={`rounded-xl p-6 border flex flex-col justify-between transition-colors ${
                      pkg.isFeatured
                        ? 'bg-[#102A43] text-white border-[#00B4D8]'
                        : 'bg-[#F1F5F9] dark:bg-[#102A43] text-[#102A43] dark:text-white border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs text-[#00B4D8] font-semibold mb-2">
                        {pkg.category.toUpperCase()}
                        {(isAr ? pkg.unitLabelAr : pkg.unitLabelEn)
                          ? ` · ${isAr ? pkg.unitLabelAr : pkg.unitLabelEn}`
                          : ''}
                      </div>
                      <h3 className="text-lg font-bold mb-2">{isAr ? pkg.nameAr : pkg.nameEn}</h3>

                      {(isAr ? pkg.summaryAr : pkg.summaryEn) && (
                        <p
                          className={`text-xs sm:text-sm leading-relaxed mb-4 ${
                            pkg.isFeatured ? 'text-slate-200' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isAr ? pkg.summaryAr : pkg.summaryEn}
                        </p>
                      )}

                      {/* BOM Items Breakdown */}
                      {hasBom && (
                        <div
                          className={`mb-4 rounded-lg border overflow-hidden text-xs tabular-nums ${
                            pkg.isFeatured
                              ? 'border-white/15 bg-[#0B1D2E]/60'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1D2E]'
                          }`}
                        >
                          <div
                            className={`px-3 py-2 font-bold border-b ${
                              pkg.isFeatured
                                ? 'border-white/10 text-[#00B4D8]'
                                : 'border-slate-200 dark:border-slate-700 text-[#00B4D8]'
                            }`}
                          >
                            {isAr ? 'مكونات العرض (BOM):' : 'Included BOM Items:'}
                          </div>
                          <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                            {pkg.bomItems!.map((line, i) => (
                              <div key={i} className="px-3 py-2 flex items-center justify-between gap-2">
                                <span className="truncate">
                                  <span className="font-tech font-bold text-[#00B4D8]">
                                    {line.quantity}×
                                  </span>{' '}
                                  {isAr ? line.nameAr : line.nameEn}
                                </span>
                                <span className="font-tech shrink-0 opacity-90">
                                  {line.lineTotalEGP.toLocaleString()} EGP
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Specs list if provided */}
                      {(isAr ? pkg.specsAr : pkg.specsEn)?.length ? (
                        <ul className="space-y-1.5 mb-5">
                          {(isAr ? pkg.specsAr : pkg.specsEn)?.map((spec, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs">
                              <Check className="w-4 h-4 text-[#00B4D8] shrink-0 mt-0.5" />
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    <div className="pt-4 border-t border-slate-300/40 dark:border-white/10 space-y-3">
                      {hasBom && (
                        <div className="space-y-1 text-xs tabular-nums">
                          <div className="flex items-center justify-between opacity-80">
                            <span>{isAr ? 'إجمالي البنود:' : 'Items Subtotal:'}</span>
                            <span className={`font-tech ${discountPct > 0 ? 'line-through' : ''}`}>
                              {subtotal.toLocaleString()} EGP
                            </span>
                          </div>
                          {discountPct > 0 && (
                            <div className="flex items-center justify-between text-[#00B4D8] font-bold">
                              <span>
                                {isAr ? `خصم العرض (${discountPct}%):` : `Offer Discount (${discountPct}%):`}
                              </span>
                              <span className="font-tech">-{discountAmt.toLocaleString()} EGP</span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-baseline justify-between">
                        <span className="text-xs font-semibold opacity-80">
                          {isAr ? 'السعر النهائي للعرض:' : 'Net Offer Price:'}
                        </span>
                        <div className="font-tech text-2xl font-extrabold tabular-nums text-[#00B4D8]">
                          {pkg.priceEGP.toLocaleString()}{' '}
                          <span className="text-xs font-normal opacity-80">EGP</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const bomSummary = hasBom
                            ? pkg
                                .bomItems!.map(
                                  (b) =>
                                    `${b.quantity}× ${isAr ? b.nameAr : b.nameEn} (${b.lineTotalEGP.toLocaleString()} EGP)`
                                )
                                .join(' | ')
                            : '';
                          onBookWithEstimate(
                            pkg.category === 'smart_software'
                              ? 'smart_software'
                              : pkg.category === 'bms'
                              ? 'bms'
                              : pkg.category === 'intercom'
                              ? 'intercom'
                              : 'cctv',
                            hasBom
                              ? pkg.bomItems!.reduce((s, b) => s + b.quantity, 0)
                              : 1,
                            pkg.priceEGP,
                            `${isAr ? pkg.nameAr : pkg.nameEn}${bomSummary ? ` — ${bomSummary}` : ''}`
                          );
                        }}
                        className={`w-full py-3 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          pkg.isFeatured
                            ? 'bg-[#00B4D8] text-[#102A43] hover:bg-[#38C9E8]'
                            : 'bg-[#102A43] dark:bg-white text-white dark:text-[#102A43] hover:opacity-90'
                        }`}
                      >
                        {isAr ? 'اعتماد العرض وطلب المعاينة' : 'Select Offer & Book Survey'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Compact Price Calculator Launch Banner (keeps main page short & clean) */}
          <div className="bg-[#102A43] text-white border border-[#00B4D8]/40 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#00B4D8]">
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span>
                  {isAr ? 'حاسبة الأسعار والمقايسة الفورية' : 'Dynamic BOQ Price Calculator'}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {isAr
                  ? 'صمّم مقايسة مشروعك واحسب التكلفة التقديرية بنفسك'
                  : 'Build Your Custom BOQ & Calculate Live Cost'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {isAr
                  ? 'افتح صفحة الحاسبة التفاعلية لاستعراض كافة البنود مصنفة حسب النظام واختيار الكميات المطلوبة وحساب الإجمالي فوراً.'
                  : 'Open the dedicated interactive calculator page to browse items by category, adjust quantities, and compute an instant BOQ.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300 tabular-nums">
                <span>
                  {isAr
                    ? `${calculatorItems.length} بند متاح للتسعير`
                    : `${calculatorItems.length} catalog items available`}
                </span>
                {estimate.lineDetails.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#00B4D8] font-bold">
                      {isAr
                        ? `المسودة الحالية: ${estimate.lineDetails.length} بنود (${estimate.total.toLocaleString()} EGP)`
                        : `Current draft: ${estimate.lineDetails.length} items (${estimate.total.toLocaleString()} EGP)`}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              {estimate.lineDetails.length > 0 && (
                <button
                  type="button"
                  onClick={handleConfirmEstimate}
                  className="px-5 py-3.5 rounded-lg border border-white/25 hover:border-[#00B4D8] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
                >
                  {isAr ? 'اعتماد المسودة الحالية' : 'Book Current Draft'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsCalculatorOpen(true)}
                className="px-6 py-3.5 bg-[#00B4D8] text-[#102A43] font-extrabold text-sm rounded-lg hover:bg-[#38C9E8] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer min-h-[46px]"
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? estimate.lineDetails.length > 0
                      ? 'تعديل بنود الحاسبة'
                      : 'افتح حاسبة الأسعار'
                    : estimate.lineDetails.length > 0
                    ? 'Edit Calculator Items'
                    : 'Open Price Calculator'}
                </span>
                <ArrowIcon className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Full-Page Interactive Price Calculator Portal */}
      {isCalculatorOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? 'صفحة حاسبة الأسعار' : 'Price Calculator Page'}
            className={`fixed inset-0 z-50 bg-[#F8FAFC] dark:bg-[#0B1D2E] text-[#102A43] dark:text-white flex flex-col ${
              isAr ? 'dir-rtl' : 'dir-ltr'
            }`}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {/* Top Bar */}
            <header className="bg-[#102A43] text-white border-b border-white/10 px-4 sm:px-6 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:py-4 shrink-0 safe-x">
              <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <SlidersHorizontal className="w-5 h-5 text-[#00B4D8] shrink-0" />
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-lg font-extrabold truncate">
                      {isAr ? 'حاسبة الأسعار والمقايسة الفورية' : 'Dynamic BOQ Price Calculator'}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-300 truncate tabular-nums">
                      {isAr
                        ? `${calculatorItems.length} بند متاح · اختر الكميات لحساب التكلفة التقديرية`
                        : `${calculatorItems.length} items available · Select quantities for instant estimate`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {estimate.lineDetails.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetCalculator}
                      title={isAr ? 'إعادة ضبط الكميات' : 'Reset quantities'}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-100 cursor-pointer min-h-[40px] whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{isAr ? 'تصفير' : 'Reset'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsCalculatorOpen(false)}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white cursor-pointer min-h-[40px] whitespace-nowrap"
                  >
                    <X className="w-4 h-4" />
                    <span>{isAr ? 'رجوع للموقع' : 'Close'}</span>
                  </button>
                </div>
              </div>
            </header>

            {/* Filter & Search Toolbar */}
            <div className="bg-white dark:bg-[#102A43] border-b border-slate-200 dark:border-slate-700 px-4 sm:px-6 py-3 shrink-0 safe-x">
              <div className="max-w-7xl mx-auto space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                    <input
                      type="text"
                      value={calcSearch}
                      onChange={(e) => setCalcSearch(e.target.value)}
                      placeholder={
                        isAr ? 'ابحث باسم البند (كاميرا، شاشة، كابل...)' : 'Search item name...'
                      }
                      className="w-full ps-9 pe-3 py-2.5 text-xs sm:text-sm rounded-lg bg-[#F1F5F9] dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00B4D8]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSelectedOnly((prev) => !prev)}
                    className={`px-3.5 py-2.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] tabular-nums ${
                      showSelectedOnly
                        ? 'bg-[#00B4D8] text-[#102A43] border-[#00B4D8]'
                        : 'bg-[#F1F5F9] dark:bg-[#0B1D2E] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#00B4D8]'
                    }`}
                  >
                    {isAr
                      ? `المختارة فقط (${estimate.lineDetails.length})`
                      : `Selected Only (${estimate.lineDetails.length})`}
                  </button>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {calcCategories.map((cat) => {
                    const count =
                      cat.id === 'all'
                        ? calculatorItems.length
                        : calculatorItems.filter((i) => i.category === cat.id).length;
                    if (cat.id !== 'all' && count === 0) return null;
                    const active = calcCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCalcCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] tabular-nums ${
                          active
                            ? 'bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43]'
                            : 'bg-[#F1F5F9] dark:bg-[#0B1D2E] text-slate-600 dark:text-slate-300 hover:text-[#102A43] dark:hover:text-white'
                        }`}
                      >
                        {isAr ? cat.labelAr : cat.labelEn} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-6 safe-x">
              <div className="max-w-7xl mx-auto">
                {calculatorItems.length === 0 ? (
                  <div className="p-10 rounded-xl bg-white dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 text-center space-y-2">
                    <p className="text-sm font-bold">
                      {isAr
                        ? 'لم يتم إضافة بنود تسعير في الحاسبة بعد'
                        : 'No calculator pricing items configured yet'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-300">
                      {isAr
                        ? 'يمكن للأدمن إضافة بنود الكاميرات والإنتركم والكابلات وBMS وأسعارها من لوحة الإدارة لتظهر هنا فوراً.'
                        : 'Admin can add camera, intercom, cabling, and BMS pricing items in the Admin Portal.'}
                    </p>
                  </div>
                ) : filteredCalculatorItems.length === 0 ? (
                  <div className="p-10 rounded-xl bg-white dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 text-center space-y-3">
                    <p className="text-sm font-bold">
                      {isAr ? 'لا توجد بنود مطابقة للبحث أو الفلتر' : 'No matching items found'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCalcCategory('all');
                        setCalcSearch('');
                        setShowSelectedOnly(false);
                      }}
                      className="px-4 py-2 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg cursor-pointer"
                    >
                      {isAr ? 'عرض جميع البنود' : 'Show All Items'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                    {/* Items Selector Column */}
                    <div className="lg:col-span-7 space-y-4">
                      {qtyItems.length > 0 && (
                        <div className="space-y-3">
                          {qtyItems.map((item) => {
                            const qty = quantities[item.id] ?? item.defaultQty ?? 0;
                            const step = item.stepQty ?? 1;
                            const minQ = item.minQty ?? 0;
                            const maxQ = item.maxQty ?? 500;
                            const lineTotal = qty * item.unitPriceEGP;
                            return (
                              <div
                                key={item.id}
                                className={`p-4 rounded-xl bg-white dark:bg-[#102A43] border transition-colors ${
                                  qty > 0
                                    ? 'border-[#00B4D8]'
                                    : 'border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold truncate">
                                      {isAr ? item.nameAr : item.nameEn}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-300 font-tech tabular-nums mt-0.5">
                                      {item.unitPriceEGP.toLocaleString()} EGP /{' '}
                                      {isAr ? item.unitLabelAr || 'وحدة' : item.unitLabelEn || 'unit'}
                                      {qty > 0 && (
                                        <span className="text-[#00B4D8] font-bold ms-2">
                                          · {lineTotal.toLocaleString()} EGP
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Touch-friendly stepper + manual input */}
                                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setQuantities((prev) => ({
                                          ...prev,
                                          [item.id]: Math.max(minQ, qty - step),
                                        }))
                                      }
                                      aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'}
                                      className="w-10 h-10 rounded-lg bg-[#F1F5F9] dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-[#00B4D8] cursor-pointer"
                                    >
                                      <Minus className="w-4 h-4" />
                                    </button>
                                    <input
                                      type="number"
                                      min={minQ}
                                      max={maxQ}
                                      step={step}
                                      value={qty}
                                      onChange={(e) =>
                                        setQuantities((prev) => ({
                                          ...prev,
                                          [item.id]: Math.max(minQ, Number(e.target.value) || 0),
                                        }))
                                      }
                                      className="w-16 h-10 px-2 text-center text-xs font-tech font-bold rounded-lg border border-slate-300 dark:border-slate-600 bg-[#F1F5F9] dark:bg-[#0B1D2E] tabular-nums"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setQuantities((prev) => ({
                                          ...prev,
                                          [item.id]: Math.min(maxQ, qty + step),
                                        }))
                                      }
                                      aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                                      className="w-10 h-10 rounded-lg bg-[#00B4D8]/15 text-[#102A43] dark:text-[#00B4D8] border border-[#00B4D8]/40 flex items-center justify-center hover:bg-[#00B4D8] hover:text-[#102A43] transition-colors cursor-pointer"
                                    >
                                      <Plus className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>

                                <input
                                  type="range"
                                  min={minQ}
                                  max={Math.min(maxQ, 64)}
                                  step={step}
                                  value={Math.min(qty, Math.min(maxQ, 64))}
                                  onChange={(e) =>
                                    setQuantities((prev) => ({
                                      ...prev,
                                      [item.id]: Number(e.target.value),
                                    }))
                                  }
                                  className="w-full accent-[#00B4D8] cursor-pointer"
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {toggleItems.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {toggleItems.map((item) => {
                            const checked = (quantities[item.id] ?? item.defaultQty ?? 0) > 0;
                            return (
                              <label
                                key={item.id}
                                className={`flex items-center justify-between gap-2 p-3.5 rounded-xl bg-white dark:bg-[#102A43] border cursor-pointer text-xs font-semibold min-h-[48px] transition-colors ${
                                  checked
                                    ? 'border-[#00B4D8]'
                                    : 'border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) =>
                                      setQuantities((prev) => ({
                                        ...prev,
                                        [item.id]: e.target.checked ? 1 : 0,
                                      }))
                                    }
                                    className="accent-[#00B4D8] w-4 h-4 shrink-0"
                                  />
                                  <span className="truncate">
                                    {isAr ? item.nameAr : item.nameEn}
                                  </span>
                                </span>
                                <span className="font-tech text-[#00B4D8] shrink-0 tabular-nums">
                                  {item.isPercentOfSubtotal
                                    ? `${item.unitPriceEGP}%`
                                    : `${item.unitPriceEGP.toLocaleString()} EGP`}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Desktop Sticky Estimate Summary Panel */}
                    <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-4 bg-[#102A43] text-white rounded-xl p-6 border border-[#00B4D8]/40">
                      <div className="text-xs text-slate-300 mb-1">
                        {isAr
                          ? 'التكلفة التقديرية الشاملة حسب البنود المختارة'
                          : 'Estimated Total Based on Selected Items'}
                      </div>
                      <div className="font-tech text-4xl font-extrabold text-[#00B4D8] tabular-nums mb-5">
                        {estimate.total.toLocaleString()}{' '}
                        <span className="text-sm font-normal text-white">EGP</span>
                      </div>

                      {estimate.lineDetails.length > 0 ? (
                        <div className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4 mb-6 max-h-[42vh] overflow-y-auto tabular-nums">
                          {estimate.lineDetails.map((line) => (
                            <div key={line.id} className="flex justify-between gap-2">
                              <span className="truncate">{line.label}</span>
                              <span className="font-tech shrink-0">
                                {line.amount.toLocaleString()} EGP
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-300 border-t border-white/10 pt-4 mb-6">
                          {isAr
                            ? 'اختر الكميات أو البنود لحساب التكلفة.'
                            : 'Select quantities or options to calculate.'}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleConfirmEstimate}
                        className="w-full py-3.5 px-5 bg-[#00B4D8] text-[#102A43] font-bold text-sm rounded-lg hover:bg-[#38C9E8] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>
                          {isAr ? 'تثبيت المقايسة وطلب معاينة' : 'Lock Estimate & Request Survey'}
                        </span>
                        <ArrowIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Sticky Summary & Action Footer */}
            <div className="lg:hidden bg-[#102A43] text-white border-t border-white/15 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0 safe-x">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-300 truncate tabular-nums">
                    {isAr
                      ? `الإجمالي (${estimate.lineDetails.length} بنود مختارة)`
                      : `Total (${estimate.lineDetails.length} selected)`}
                  </div>
                  <div className="font-tech text-xl font-extrabold text-[#00B4D8] tabular-nums">
                    {estimate.total.toLocaleString()}{' '}
                    <span className="text-xs font-normal text-white">EGP</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleConfirmEstimate}
                  className="px-4 py-3 bg-[#00B4D8] text-[#102A43] font-extrabold text-xs sm:text-sm rounded-lg hover:bg-[#38C9E8] transition-colors inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer min-h-[44px] whitespace-nowrap"
                >
                  <span>{isAr ? 'تثبيت وطلب معاينة' : 'Confirm BOQ'}</span>
                  <ArrowIcon className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
