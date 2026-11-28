import React, { useState, useEffect, useMemo } from 'react';
import { Check, SlidersHorizontal, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import {
  CalculatorItem,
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

  const categories: { id: 'all' | SolutionCategory; labelAr: string; labelEn: string }[] = [
    { id: 'all', labelAr: 'الكل', labelEn: 'All' },
    { id: 'cctv', labelAr: 'كاميرات المراقبة', labelEn: 'CCTV' },
    { id: 'intercom', labelAr: 'الإنتركم والدخول', labelEn: 'Intercom & Access' },
    { id: 'bms', labelAr: 'أنظمة BMS', labelEn: 'BMS' },
    { id: 'smart_software', labelAr: 'منصات المباني', labelEn: 'Building Software' },
  ];

  const handleConfirmEstimate = () => {
    const notesText = estimate.lineDetails
      .map((l) => `${l.label}: ${l.amount.toLocaleString()} EGP`)
      .join(' | ');
    onBookWithEstimate(
      'full_low_current',
      estimate.totalUnits,
      estimate.total,
      notesText || (isAr ? 'مقايسة مخصصة' : 'Custom BOQ')
    );
  };

  return (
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
          <div className="mb-14 p-8 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 text-center">
            <p className="text-sm font-semibold mb-1">
              {isAr
                ? 'لا توجد عروض منشورة حالياً في هذا القسم'
                : 'No BOM offers published in this category yet'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isAr
                ? 'تُدار العروض والبنود وأسعارها مباشرة من لوحة الإدارة، أو يمكنك حساب مقايسة مخصصة بالأسفل.'
                : 'BOM offers and pricing sync live from the Admin Portal, or build a custom BOQ below.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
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
                    {/* Subtotal & Offer Discount Breakdown */}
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

        {/* Live Dynamic BOQ Estimator */}
        <div className="bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <SlidersHorizontal className="w-5 h-5 text-[#00B4D8]" />
            <div>
              <h3 className="text-xl font-bold">
                {isAr ? 'حاسبة الأسعار والمقايسة الفورية' : 'Dynamic BOQ Price Calculator'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {isAr
                  ? 'كل البنود والأسعار التالية محدثة مباشرة من إدارة MK-Teck لحساب التكلفة التقديرية لمشروعك.'
                  : 'All line items and unit prices below sync directly from MK-Teck Admin Portal.'}
              </p>
            </div>
          </div>

          {calculatorItems.length === 0 ? (
            <div className="p-8 rounded-xl bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 text-center space-y-2">
              <p className="text-sm font-semibold">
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
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                {calculatorItems
                  .filter((i) => i.inputType === 'quantity')
                  .map((item) => {
                    const qty = quantities[item.id] ?? item.defaultQty ?? 0;
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold mb-2">
                          <div>
                            <span>{isAr ? item.nameAr : item.nameEn}</span>
                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ms-2 font-tech">
                              ({item.unitPriceEGP.toLocaleString()} EGP /{' '}
                              {isAr ? item.unitLabelAr || 'وحدة' : item.unitLabelEn || 'unit'})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={item.minQty ?? 0}
                              max={item.maxQty ?? 500}
                              step={item.stepQty ?? 1}
                              value={qty}
                              onChange={(e) =>
                                setQuantities((prev) => ({
                                  ...prev,
                                  [item.id]: Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              className="w-20 px-2 py-1 text-center text-xs font-tech font-bold rounded border border-slate-300 dark:border-slate-600 bg-[#F1F5F9] dark:bg-[#102A43]"
                            />
                          </div>
                        </div>
                        <input
                          type="range"
                          min={item.minQty ?? 0}
                          max={item.maxQty ?? 64}
                          step={item.stepQty ?? 1}
                          value={Math.min(qty, item.maxQty ?? 64)}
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

                {calculatorItems.some((i) => i.inputType === 'toggle') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {calculatorItems
                      .filter((i) => i.inputType === 'toggle')
                      .map((item) => {
                        const checked = (quantities[item.id] ?? item.defaultQty ?? 0) > 0;
                        return (
                          <label
                            key={item.id}
                            className="flex items-center justify-between gap-2 p-3.5 rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 cursor-pointer text-xs font-semibold"
                          >
                            <span className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setQuantities((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.checked ? 1 : 0,
                                  }))
                                }
                                className="accent-[#00B4D8] w-4 h-4"
                              />
                              <span>{isAr ? item.nameAr : item.nameEn}</span>
                            </span>
                            <span className="font-tech text-[#00B4D8]">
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

              <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#102A43] text-white rounded-xl p-5 sm:p-6 border border-[#00B4D8]/40">
                <div className="text-xs text-slate-300 mb-1">
                  {isAr
                    ? 'التكلفة التقديرية الشاملة حسب البنود المختارة'
                    : 'Estimated Total Based on Selected Items'}
                </div>
                <div className="font-tech text-3xl sm:text-4xl font-extrabold text-[#00B4D8] tabular-nums mb-5">
                  {estimate.total.toLocaleString()}{' '}
                  <span className="text-sm font-normal text-white">EGP</span>
                </div>

                {estimate.lineDetails.length > 0 ? (
                  <div className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4 mb-6 tabular-nums">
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
                  <span>{isAr ? 'تثبيت المقايسة وطلب معاينة' : 'Lock Estimate & Request Survey'}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
