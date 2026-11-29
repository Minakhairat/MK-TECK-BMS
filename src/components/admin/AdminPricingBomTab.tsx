import React, { useState, useMemo } from 'react';
import { Pencil, Trash2, Plus, SlidersHorizontal } from 'lucide-react';
import {
  BOMItemEntry,
  CalculatorItem,
  CalculatorItemCategory,
  Language,
  MKInventoryItem,
  MKSupplier,
  SolutionCategory,
  SolutionPackage,
} from '../../types';
import {
  saveSolutionPackage,
  deleteSolutionPackage,
  saveCalculatorItem,
  deleteCalculatorItem,
  saveInventoryItem,
} from '../../services/mkTeckService';

interface AdminPricingBomTabProps {
  lang: Language;
  packages: SolutionPackage[];
  calculatorItems: CalculatorItem[];
  suppliers: MKSupplier[];
  inventoryItems: MKInventoryItem[];
}

export const AdminPricingBomTab: React.FC<AdminPricingBomTabProps> = ({
  lang,
  packages,
  calculatorItems,
  suppliers,
  inventoryItems,
}) => {
  const isAr = lang === 'ar';
  const [subTab, setSubTab] = useState<'packages' | 'calculator'>('packages');

  // --- BOM Package Offer State ---
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgCategory, setPkgCategory] = useState<SolutionCategory>('cctv');
  const [pkgNameAr, setPkgNameAr] = useState('');
  const [pkgNameEn, setPkgNameEn] = useState('');
  const [pkgUnitAr, setPkgUnitAr] = useState('');
  const [pkgSummaryAr, setPkgSummaryAr] = useState('');
  const [pkgSpecsArText, setPkgSpecsArText] = useState('');
  const [pkgFeatured, setPkgFeatured] = useState(false);
  const [pkgDiscountPct, setPkgDiscountPct] = useState('0');
  const [pkgManualPrice, setPkgManualPrice] = useState('0');
  const [pkgBomItems, setPkgBomItems] = useState<BOMItemEntry[]>([]);
  const [selectedCatalogItemId, setSelectedCatalogItemId] = useState('');

  // --- Calculator BOQ Item State (with Admin-Only Supplier Price + Consumer Price) ---
  const [editingCalcId, setEditingCalcId] = useState<string | null>(null);
  const [calcCategory, setCalcCategory] = useState<CalculatorItemCategory>('cctv');
  const [calcInputType, setCalcInputType] = useState<'quantity' | 'toggle'>('quantity');
  const [calcNameAr, setCalcNameAr] = useState('');
  const [calcNameEn, setCalcNameEn] = useState('');
  const [calcUnitAr, setCalcUnitAr] = useState('');
  const [calcSupplierPrice, setCalcSupplierPrice] = useState('0');
  const [calcUnitPrice, setCalcUnitPrice] = useState('0');
  const [calcStockQty, setCalcStockQty] = useState('0');
  const [calcSupplierId, setCalcSupplierId] = useState('');
  const [calcIsPercent, setCalcIsPercent] = useState(false);
  const [calcMaxQty, setCalcMaxQty] = useState('64');
  const [calcDefaultQty, setCalcDefaultQty] = useState('0');
  const [calcSortOrder, setCalcSortOrder] = useState('1');

  const inventoryMap = useMemo(() => {
    const map = new Map<string, MKInventoryItem>();
    inventoryItems.forEach((inv) => map.set(inv.itemId, inv));
    return map;
  }, [inventoryItems]);

  const bomTotals = useMemo(() => {
    const subtotal = pkgBomItems.reduce((sum, item) => sum + item.lineTotalEGP, 0);
    const pct = Math.min(100, Math.max(0, Number(pkgDiscountPct) || 0));
    const discountAmount = Math.round((subtotal * pct) / 100);
    const netPrice = Math.max(0, subtotal - discountAmount);
    return { subtotal, pct, discountAmount, netPrice };
  }, [pkgBomItems, pkgDiscountPct]);

  // --- BOM Package Handlers ---
  const resetPkgForm = () => {
    setEditingPkgId(null);
    setPkgCategory('cctv');
    setPkgNameAr('');
    setPkgNameEn('');
    setPkgUnitAr('');
    setPkgSummaryAr('');
    setPkgSpecsArText('');
    setPkgFeatured(false);
    setPkgDiscountPct('0');
    setPkgManualPrice('0');
    setPkgBomItems([]);
    setSelectedCatalogItemId('');
  };

  const handleEditPkg = (pkg: SolutionPackage) => {
    setSubTab('packages');
    setEditingPkgId(pkg.id);
    setPkgCategory(pkg.category);
    setPkgNameAr(pkg.nameAr);
    setPkgNameEn(pkg.nameEn);
    setPkgUnitAr(pkg.unitLabelAr || '');
    setPkgSummaryAr(pkg.summaryAr || '');
    setPkgSpecsArText((pkg.specsAr || []).join('\n'));
    setPkgFeatured(Boolean(pkg.isFeatured));
    setPkgDiscountPct(String(pkg.discountPercent ?? 0));
    setPkgManualPrice(String(pkg.priceEGP));
    setPkgBomItems(pkg.bomItems || []);
  };

  const addBomRowFromCatalog = () => {
    const item = calculatorItems.find((c) => c.id === selectedCatalogItemId);
    if (!item) return;
    setPkgBomItems((prev) => [
      ...prev,
      {
        itemId: item.id,
        nameAr: item.nameAr,
        nameEn: item.nameEn,
        unitLabelAr: item.unitLabelAr || 'قطعة',
        unitLabelEn: item.unitLabelEn || item.unitLabelAr || 'unit',
        quantity: 1,
        unitPriceEGP: item.unitPriceEGP,
        lineTotalEGP: item.unitPriceEGP,
      },
    ]);
    setSelectedCatalogItemId('');
  };

  const addBlankBomRow = () => {
    setPkgBomItems((prev) => [
      ...prev,
      {
        nameAr: '',
        nameEn: '',
        unitLabelAr: 'قطعة',
        unitLabelEn: 'pcs',
        quantity: 1,
        unitPriceEGP: 0,
        lineTotalEGP: 0,
      },
    ]);
  };

  const updateBomRow = (index: number, patch: Partial<BOMItemEntry>) => {
    setPkgBomItems((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        const next = { ...row, ...patch };
        next.lineTotalEGP = Math.round(
          Math.max(0, Number(next.quantity) || 0) * Math.max(0, Number(next.unitPriceEGP) || 0)
        );
        return next;
      })
    );
  };

  const removeBomRow = (index: number) => {
    setPkgBomItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSavePkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgNameAr.trim()) return;
    const validBom = pkgBomItems.filter((b) => b.nameAr.trim());
    const specsAr = pkgSpecsArText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const finalPrice =
      validBom.length > 0 ? bomTotals.netPrice : Math.max(0, Number(pkgManualPrice) || 0);

    await saveSolutionPackage({
      id: editingPkgId || `pkg_${Date.now()}`,
      category: pkgCategory,
      nameAr: pkgNameAr,
      nameEn: pkgNameEn.trim() || pkgNameAr,
      bomItems: validBom,
      subtotalEGP: validBom.length > 0 ? bomTotals.subtotal : finalPrice,
      discountPercent: bomTotals.pct,
      priceEGP: finalPrice,
      unitLabelAr: pkgUnitAr || undefined,
      unitLabelEn: pkgUnitAr || undefined,
      summaryAr: pkgSummaryAr || undefined,
      summaryEn: pkgSummaryAr || undefined,
      specsAr,
      specsEn: specsAr,
      isFeatured: pkgFeatured,
      isActive: true,
    });
    resetPkgForm();
  };

  // --- Calculator Item Handlers ---
  const resetCalcForm = () => {
    setEditingCalcId(null);
    setCalcCategory('cctv');
    setCalcInputType('quantity');
    setCalcNameAr('');
    setCalcNameEn('');
    setCalcUnitAr('');
    setCalcSupplierPrice('0');
    setCalcUnitPrice('0');
    setCalcStockQty('0');
    setCalcSupplierId('');
    setCalcIsPercent(false);
    setCalcMaxQty('64');
    setCalcDefaultQty('0');
    setCalcSortOrder(String(calculatorItems.length + 1));
  };

  const handleEditCalc = (item: CalculatorItem) => {
    const inv = inventoryMap.get(item.id);
    setSubTab('calculator');
    setEditingCalcId(item.id);
    setCalcCategory(item.category);
    setCalcInputType(item.inputType);
    setCalcNameAr(item.nameAr);
    setCalcNameEn(item.nameEn);
    setCalcUnitAr(item.unitLabelAr || '');
    setCalcSupplierPrice(String(inv?.supplierPriceEGP ?? 0));
    setCalcUnitPrice(String(item.unitPriceEGP));
    setCalcStockQty(String(inv?.stockQty ?? 0));
    setCalcSupplierId(item.supplierId || inv?.supplierId || '');
    setCalcIsPercent(Boolean(item.isPercentOfSubtotal));
    setCalcMaxQty(String(item.maxQty ?? 64));
    setCalcDefaultQty(String(item.defaultQty ?? 0));
    setCalcSortOrder(String(item.sortOrder ?? 1));
  };

  const handleSaveCalc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calcNameAr.trim()) return;
    const itemId = editingCalcId || `calc_${Date.now()}`;
    const chosenSupplier = suppliers.find((s) => s.id === calcSupplierId);
    const existingInv = inventoryMap.get(itemId);
    const consumerPrice = Math.max(0, Number(calcUnitPrice) || 0);
    const supplierPrice = Math.max(0, Number(calcSupplierPrice) || 0);
    const stockQty = Math.max(0, Number(calcStockQty) || 0);

    await saveCalculatorItem({
      id: itemId,
      category: calcCategory,
      inputType: calcInputType,
      nameAr: calcNameAr,
      nameEn: calcNameEn.trim() || calcNameAr,
      unitLabelAr: calcUnitAr || undefined,
      unitLabelEn: calcUnitAr || undefined,
      unitPriceEGP: consumerPrice,
      supplierId: chosenSupplier?.id || undefined,
      supplierName: chosenSupplier?.name || undefined,
      isPercentOfSubtotal: calcInputType === 'toggle' ? calcIsPercent : false,
      minQty: 0,
      maxQty: Number(calcMaxQty) || 64,
      stepQty: 1,
      defaultQty: Number(calcDefaultQty) || 0,
      sortOrder: Number(calcSortOrder) || 0,
      isActive: true,
    });

    await saveInventoryItem({
      itemId,
      itemNameAr: calcNameAr,
      itemNameEn: calcNameEn.trim() || calcNameAr,
      supplierId: chosenSupplier?.id || existingInv?.supplierId,
      supplierName: chosenSupplier?.name || existingInv?.supplierName,
      supplierPriceEGP: supplierPrice,
      stockQty,
      minStockAlert: existingInv?.minStockAlert ?? 2,
    });

    resetCalcForm();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold">
          {isAr
            ? 'إدارة العروض (BOM) وبنود المنتجات والموردين'
            : 'BOM Package Offers & Priced BOQ Catalog'}
        </h3>
        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] dark:bg-[#102A43] rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setSubTab('packages')}
            className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer ${
              subTab === 'packages'
                ? 'bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isAr ? `عروض الباقات BOM (${packages.length})` : `BOM Offers (${packages.length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('calculator')}
            className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer inline-flex items-center gap-1 ${
              subTab === 'calculator'
                ? 'bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? `بنود الحاسبة والموردين (${calculatorItems.length})`
                : `BOQ Items & Suppliers (${calculatorItems.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* SUB-TAB A: BOM OFFERS / PACKAGES */}
      {subTab === 'packages' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSavePkg}
            className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">
                {editingPkgId
                  ? isAr
                    ? 'تعديل العرض (BOM)'
                    : 'Edit BOM Offer'
                  : isAr
                  ? 'إنشاء عرض باقة جديدة بنظام BOM'
                  : 'Create New BOM Package Offer'}
              </span>
              {editingPkgId && (
                <button
                  type="button"
                  onClick={resetPkgForm}
                  className="text-xs text-slate-500 hover:underline cursor-pointer"
                >
                  {isAr ? 'إلغاء التعديل' : 'Cancel Edit'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'التصنيف' : 'Category'}
                </label>
                <select
                  value={pkgCategory}
                  onChange={(e) => setPkgCategory(e.target.value as SolutionCategory)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                >
                  <option value="cctv">{isAr ? 'كاميرات مراقبة' : 'CCTV'}</option>
                  <option value="intercom">{isAr ? 'إنتركم ودخول' : 'Intercom & Access'}</option>
                  <option value="bms">BMS</option>
                  <option value="smart_software">{isAr ? 'منصة مباني' : 'Building Software'}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'اسم العرض (عربي) *' : 'Offer Title (AR) *'}
                </label>
                <input
                  type="text"
                  required
                  value={pkgNameAr}
                  onChange={(e) => setPkgNameAr(e.target.value)}
                  placeholder={isAr ? 'عرض باقة 4 كاميرات IP شاملة' : 'Offer Title'}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'اسم العرض (إنجليزي)' : 'Offer Title (EN)'}
                </label>
                <input
                  type="text"
                  value={pkgNameEn}
                  onChange={(e) => setPkgNameEn(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>
            </div>

            {/* BOM Line Item Builder */}
            <div className="p-3.5 rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#00B4D8]">
                  {isAr ? 'اختيار بنود العرض (BOM)' : 'Select Offer BOM Items'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedCatalogItemId}
                    onChange={(e) => setSelectedCatalogItemId(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
                  >
                    <option value="">
                      {isAr ? '-- اختر بنداً مسعراً لإضافته --' : '-- Pick priced item --'}
                    </option>
                    {calculatorItems.map((ci) => (
                      <option key={ci.id} value={ci.id}>
                        {isAr ? ci.nameAr : ci.nameEn} ({ci.unitPriceEGP.toLocaleString()} EGP)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addBomRowFromCatalog}
                    disabled={!selectedCatalogItemId}
                    className="px-3 py-1.5 bg-[#102A43] text-white text-xs font-bold rounded cursor-pointer disabled:opacity-40"
                  >
                    {isAr ? '+ إضافة البند' : '+ Add Item'}
                  </button>
                  <button
                    type="button"
                    onClick={addBlankBomRow}
                    className="px-3 py-1.5 bg-[#00B4D8]/20 text-[#102A43] dark:text-[#00B4D8] text-xs font-bold rounded cursor-pointer"
                  >
                    {isAr ? '+ سطر مخصص' : '+ Custom Row'}
                  </button>
                </div>
              </div>

              {pkgBomItems.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {isAr
                    ? 'اختر البنود من القائمة أعلاه أو أضف سطراً مخصصاً لحساب إجمالي العرض تلقائياً.'
                    : 'Pick items above or add a custom BOM row to calculate offer subtotal automatically.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {pkgBomItems.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2 rounded bg-[#F1F5F9] dark:bg-[#102A43] text-xs"
                    >
                      <input
                        type="text"
                        value={row.nameAr}
                        onChange={(e) =>
                          updateBomRow(idx, {
                            nameAr: e.target.value,
                            nameEn: row.nameEn || e.target.value,
                          })
                        }
                        placeholder={isAr ? 'اسم البند' : 'Item name'}
                        className="sm:col-span-5 px-2.5 py-1.5 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                      />
                      <input
                        type="number"
                        min={1}
                        value={row.quantity}
                        onChange={(e) => updateBomRow(idx, { quantity: Number(e.target.value) || 0 })}
                        placeholder={isAr ? 'الكمية' : 'Qty'}
                        className="sm:col-span-2 px-2.5 py-1.5 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech text-center"
                      />
                      <input
                        type="number"
                        min={0}
                        value={row.unitPriceEGP}
                        onChange={(e) =>
                          updateBomRow(idx, { unitPriceEGP: Number(e.target.value) || 0 })
                        }
                        placeholder={isAr ? 'سعر الوحدة' : 'Unit Price'}
                        className="sm:col-span-2 px-2.5 py-1.5 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech text-center"
                      />
                      <div className="sm:col-span-2 font-tech font-bold text-end tabular-nums">
                        {row.lineTotalEGP.toLocaleString()} EGP
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBomRow(idx)}
                        className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'نسبة الخصم الخاصة بالعرض (%)' : 'Offer Discount (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={pkgDiscountPct}
                  onChange={(e) => setPkgDiscountPct(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                />
              </div>

              {pkgBomItems.length === 0 ? (
                <div>
                  <label className="block text-[11px] font-bold mb-1">
                    {isAr ? 'السعر الإجمالي اليدوي (ج.م)' : 'Manual Price (EGP)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pkgManualPrice}
                    onChange={(e) => setPkgManualPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                  />
                </div>
              ) : (
                <div className="sm:col-span-2 px-4 py-2.5 rounded-lg bg-[#102A43] text-white text-xs flex flex-wrap items-center justify-between gap-2 font-tech tabular-nums">
                  <span>
                    {isAr ? 'إجمالي البنود:' : 'Subtotal:'}{' '}
                    <strong>{bomTotals.subtotal.toLocaleString()}</strong> EGP
                  </span>
                  <span>
                    {isAr ? `خصم ${bomTotals.pct}%:` : `Discount ${bomTotals.pct}%:`}{' '}
                    <strong className="text-red-300">
                      -{bomTotals.discountAmount.toLocaleString()}
                    </strong>{' '}
                    EGP
                  </span>
                  <span className="text-[#00B4D8] font-bold text-sm">
                    {isAr ? 'صافي العرض:' : 'Net Offer:'}{' '}
                    {bomTotals.netPrice.toLocaleString()} EGP
                  </span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'نطاق العرض (مثال: شامل التركيب)' : 'Unit Label'}
                </label>
                <input
                  type="text"
                  value={pkgUnitAr}
                  onChange={(e) => setPkgUnitAr(e.target.value)}
                  placeholder={isAr ? 'توريد وتركيب وبرمجة' : 'Supply & Install'}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'وصف العرض للعملاء' : 'Offer Summary'}
                </label>
                <input
                  type="text"
                  value={pkgSummaryAr}
                  onChange={(e) => setPkgSummaryAr(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pkgFeatured}
                    onChange={(e) => setPkgFeatured(e.target.checked)}
                    className="accent-[#00B4D8] w-4 h-4"
                  />
                  <span>{isAr ? 'تمييز العرض على الموقع بلون داكن' : 'Highlight Featured Offer'}</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {editingPkgId
                  ? isAr
                    ? 'حفظ تعديل العرض'
                    : 'Update Offer'
                  : isAr
                  ? 'نشر العرض (BOM) في الموقع'
                  : 'Publish BOM Offer'}
              </span>
            </button>
          </form>

          <div className="space-y-2">
            {packages.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl">
                {isAr ? 'لا توجد عروض مضافة بعد.' : 'No BOM offers created yet.'}
              </div>
            ) : (
              packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold">{isAr ? pkg.nameAr : pkg.nameEn}</div>
                    <div className="text-xs font-tech text-[#00B4D8]">
                      {pkg.category} · {pkg.bomItems?.length || 0} {isAr ? 'بنود' : 'BOM items'} ·{' '}
                      {pkg.discountPercent ? `-${pkg.discountPercent}% · ` : ''}
                      {pkg.priceEGP.toLocaleString()} EGP
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveSolutionPackage({ ...pkg, isActive: !pkg.isActive })}
                      className="px-2.5 py-1 text-xs rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                    >
                      {pkg.isActive ? (isAr ? 'ظاهر بالموقع' : 'Active') : isAr ? 'مخفي' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditPkg(pkg)}
                      className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSolutionPackage(pkg.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB B: CALCULATOR / PRODUCTS WITH SUPPLIER ATTRIBUTION */}
      {subTab === 'calculator' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveCalc}
            className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">
                {editingCalcId
                  ? isAr
                    ? 'تعديل البند والمورد'
                    : 'Edit BOQ Item & Supplier'
                  : isAr
                  ? 'تسجيل بند جديد بسعره وتحديد المورد'
                  : 'Register Priced BOQ Item & Link Supplier'}
              </span>
              {editingCalcId && (
                <button
                  type="button"
                  onClick={resetCalcForm}
                  className="text-xs text-slate-500 hover:underline cursor-pointer"
                >
                  {isAr ? 'إلغاء التعديل' : 'Cancel Edit'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'التصنيف' : 'Category'}
                </label>
                <select
                  value={calcCategory}
                  onChange={(e) => setCalcCategory(e.target.value as CalculatorItemCategory)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                >
                  <option value="cctv">{isAr ? 'كاميرات مراقبة' : 'CCTV'}</option>
                  <option value="intercom">{isAr ? 'إنتركم ودخول' : 'Intercom & Access'}</option>
                  <option value="bms">BMS</option>
                  <option value="cabling">{isAr ? 'كابلات وشبكات' : 'Cabling'}</option>
                  <option value="smart_software">{isAr ? 'منصة برمجية' : 'Software'}</option>
                  <option value="sla">{isAr ? 'صيانة SLA' : 'SLA'}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'اسم البند (عربي) *' : 'Item Name (AR) *'}
                </label>
                <input
                  type="text"
                  required
                  value={calcNameAr}
                  onChange={(e) => setCalcNameAr(e.target.value)}
                  placeholder={isAr ? 'كاميرا IP 4MP ColorVu' : '4MP IP Camera'}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1 text-amber-700 dark:text-amber-300">
                  {isAr
                    ? 'سعر المورد / التكلفة (ج.م) — للإدارة فقط *'
                    : 'Supplier Cost (EGP) — Admin Only *'}
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={calcSupplierPrice}
                  onChange={(e) => setCalcSupplierPrice(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-amber-400/70 dark:border-amber-500/60 font-tech"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1 text-[#00B4D8]">
                  {isAr
                    ? 'سعر البيع للمستهلك (ج.م) — ظاهر بالموقع *'
                    : 'Consumer Selling Price (EGP) *'}
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={calcUnitPrice}
                  onChange={(e) => setCalcUnitPrice(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'رصيد المخزن الحالي' : 'Warehouse Stock Qty'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={calcStockQty}
                  onChange={(e) => setCalcStockQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'تحديد المورد لهذا البند' : 'Assigned Supplier'}
                </label>
                <select
                  value={calcSupplierId}
                  onChange={(e) => setCalcSupplierId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                >
                  <option value="">
                    {isAr ? '-- اختر المورد من السجل --' : '-- Select Supplier --'}
                  </option>
                  {suppliers.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} {sup.specialty ? `(${sup.specialty})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'وحدة القياس' : 'Unit'}
                </label>
                <input
                  type="text"
                  value={calcUnitAr}
                  onChange={(e) => setCalcUnitAr(e.target.value)}
                  placeholder={isAr ? 'قطعة / كاميرا / متر' : 'pcs / meter'}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'طريقة الظهور في الحاسبة' : 'Calculator Mode'}
                </label>
                <select
                  value={calcInputType}
                  onChange={(e) => setCalcInputType(e.target.value as 'quantity' | 'toggle')}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                >
                  <option value="quantity">{isAr ? 'عدّاد كميات' : 'Quantity Counter'}</option>
                  <option value="toggle">{isAr ? 'خيار تفعيل نعم/لا' : 'Checkbox Toggle'}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isAr ? 'اسم البند (إنجليزي)' : 'Item Name (EN)'}
                </label>
                <input
                  type="text"
                  value={calcNameEn}
                  onChange={(e) => setCalcNameEn(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
              </div>

              {calcInputType === 'quantity' ? (
                <>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      {isAr ? 'أقصى كمية في الحاسبة' : 'Max Qty'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={calcMaxQty}
                      onChange={(e) => setCalcMaxQty(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      {isAr ? 'ترتيب العرض' : 'Sort Order'}
                    </label>
                    <input
                      type="number"
                      value={calcSortOrder}
                      onChange={(e) => setCalcSortOrder(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                    />
                  </div>
                </>
              ) : (
                <div className="sm:col-span-2 flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={calcIsPercent}
                      onChange={(e) => setCalcIsPercent(e.target.checked)}
                      className="accent-[#00B4D8] w-4 h-4"
                    />
                    <span>
                      {isAr ? 'حساب هذا البند كنسبة مئوية (%)' : 'Percentage (%) of subtotal'}
                    </span>
                  </label>
                </div>
              )}
              {!calcIsPercent && (
                <div className="sm:col-span-3 px-3.5 py-2 rounded-lg bg-[#102A43] text-white text-xs flex flex-wrap items-center justify-between gap-2 font-tech tabular-nums">
                  <span>
                    {isAr ? 'سعر المورد (سري للإدارة):' : 'Supplier Cost (Private):'}{' '}
                    <strong className="text-amber-300">
                      {(Number(calcSupplierPrice) || 0).toLocaleString()} EGP
                    </strong>
                  </span>
                  <span>
                    {isAr ? 'سعر المستهلك (الموقع والحسابات):' : 'Consumer Price (Public):'}{' '}
                    <strong className="text-[#00B4D8]">
                      {(Number(calcUnitPrice) || 0).toLocaleString()} EGP
                    </strong>
                  </span>
                  <span>
                    {isAr ? 'صافي ربح القطعة:' : 'Unit Margin:'}{' '}
                    <strong
                      className={
                        (Number(calcUnitPrice) || 0) - (Number(calcSupplierPrice) || 0) >= 0
                          ? 'text-emerald-300'
                          : 'text-red-300'
                      }
                    >
                      {(
                        (Number(calcUnitPrice) || 0) - (Number(calcSupplierPrice) || 0)
                      ).toLocaleString()}{' '}
                      EGP
                    </strong>
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {editingCalcId
                  ? isAr
                    ? 'حفظ تعديل البند'
                    : 'Update Item'
                  : isAr
                  ? 'حفظ البند والمورد'
                  : 'Save Item & Supplier'}
              </span>
            </button>
          </form>

          <div className="space-y-2">
            {calculatorItems.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl">
                {isAr ? 'لا توجد بنود مسعرة بعد.' : 'No BOQ items saved yet.'}
              </div>
            ) : (
              calculatorItems.map((item) => {
                const inv = inventoryMap.get(item.id);
                const supplierCost = inv?.supplierPriceEGP ?? 0;
                const stockQty = inv?.stockQty ?? 0;
                const margin = item.unitPriceEGP - supplierCost;
                return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-bold">{isAr ? item.nameAr : item.nameEn}</div>
                    <div className="text-xs font-tech flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-[#00B4D8] font-bold">
                        {item.isPercentOfSubtotal
                          ? `${item.unitPriceEGP}%`
                          : `${isAr ? 'سعر المستهلك:' : 'Selling:'} ${item.unitPriceEGP.toLocaleString()} EGP`}
                      </span>
                      {!item.isPercentOfSubtotal && (
                        <>
                          <span className="text-slate-400">·</span>
                          <span className="text-amber-600 dark:text-amber-300 font-semibold">
                            {isAr ? 'سعر المورد (سري):' : 'Cost:'} {supplierCost.toLocaleString()} EGP
                          </span>
                          <span className="text-slate-400">·</span>
                          <span
                            className={
                              margin >= 0
                                ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                : 'text-red-600 dark:text-red-400 font-semibold'
                            }
                          >
                            {isAr ? 'الربح:' : 'Margin:'} {margin.toLocaleString()} EGP
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-700 dark:text-slate-200">
                            {isAr ? 'بالمخزن:' : 'Stock:'} <strong>{stockQty}</strong>{' '}
                            {isAr ? item.unitLabelAr || 'قطعة' : item.unitLabelEn || 'unit'}
                          </span>
                        </>
                      )}
                      {item.supplierName && (
                        <span className="text-slate-600 dark:text-slate-300">
                          · {isAr ? 'المورد:' : 'Supplier:'} {item.supplierName}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveCalculatorItem({ ...item, isActive: !item.isActive })}
                      className="px-2.5 py-1 text-xs rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                    >
                      {item.isActive ? (isAr ? 'مفعل' : 'Active') : isAr ? 'موقوف' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditCalc(item)}
                      className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCalculatorItem(item.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
