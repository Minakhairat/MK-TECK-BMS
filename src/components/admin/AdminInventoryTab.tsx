import React, { useState, useMemo } from 'react';
import { ArrowDownCircle, ArrowUpCircle, PackageCheck, Search, AlertTriangle } from 'lucide-react';
import {
  CalculatorItem,
  InventoryMovement,
  Language,
  MKInventoryItem,
} from '../../types';
import { recordInventoryAdjustment, saveInventoryItem } from '../../services/mkTeckService';

interface AdminInventoryTabProps {
  lang: Language;
  calculatorItems: CalculatorItem[];
  inventoryItems: MKInventoryItem[];
  movements: InventoryMovement[];
}

export const AdminInventoryTab: React.FC<AdminInventoryTabProps> = ({
  lang,
  calculatorItems,
  inventoryItems,
  movements,
}) => {
  const isAr = lang === 'ar';
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low'>('all');

  // Stock Movement Form State
  const [selectedItemId, setSelectedItemId] = useState('');
  const [moveType, setMoveType] = useState<'in' | 'out'>('in');
  const [moveQty, setMoveQty] = useState('1');
  const [moveCost, setMoveCost] = useState('');
  const [minAlert, setMinAlert] = useState('2');
  const [moveNotes, setMoveNotes] = useState('');
  const [recordAsExpense, setRecordAsExpense] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const inventoryMap = useMemo(() => {
    const map = new Map<string, MKInventoryItem>();
    inventoryItems.forEach((inv) => map.set(inv.itemId, inv));
    return map;
  }, [inventoryItems]);

  const combinedRows = useMemo(() => {
    return calculatorItems.map((ci) => {
      const inv = inventoryMap.get(ci.id);
      const stockQty = inv?.stockQty ?? 0;
      const minStockAlert = inv?.minStockAlert ?? 2;
      const supplierPriceEGP = inv?.supplierPriceEGP ?? 0;
      const sellingPriceEGP = ci.unitPriceEGP;
      return {
        item: ci,
        inv,
        stockQty,
        minStockAlert,
        supplierPriceEGP,
        sellingPriceEGP,
        totalCostValue: stockQty * supplierPriceEGP,
        totalSellingValue: stockQty * sellingPriceEGP,
        isLow: stockQty <= minStockAlert,
      };
    });
  }, [calculatorItems, inventoryMap]);

  const kpis = useMemo(() => {
    return combinedRows.reduce(
      (acc, r) => {
        acc.totalSku += 1;
        acc.totalUnits += r.stockQty;
        acc.totalCostValue += r.totalCostValue;
        acc.totalSellingValue += r.totalSellingValue;
        if (r.isLow) acc.lowCount += 1;
        return acc;
      },
      { totalSku: 0, totalUnits: 0, totalCostValue: 0, totalSellingValue: 0, lowCount: 0 }
    );
  }, [combinedRows]);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return combinedRows.filter((r) => {
      if (stockFilter === 'in_stock' && r.stockQty <= 0) return false;
      if (stockFilter === 'low' && !r.isLow) return false;
      if (!q) return true;
      return (
        r.item.nameAr.toLowerCase().includes(q) ||
        r.item.nameEn.toLowerCase().includes(q) ||
        (r.item.supplierName || '').toLowerCase().includes(q)
      );
    });
  }, [combinedRows, searchTerm, stockFilter]);

  const handleSelectItemForMove = (itemId: string, preferredType?: 'in' | 'out') => {
    setSelectedItemId(itemId);
    if (preferredType) setMoveType(preferredType);
    const inv = inventoryMap.get(itemId);
    setMoveCost(String(inv?.supplierPriceEGP ?? 0));
    setMinAlert(String(inv?.minStockAlert ?? 2));
  };

  const handleSubmitMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetItem = calculatorItems.find((c) => c.id === selectedItemId);
    const qty = Math.max(0, Number(moveQty) || 0);
    if (!targetItem || qty <= 0) return;

    setSubmitting(true);
    try {
      await recordInventoryAdjustment({
        item: targetItem,
        currentInventory: inventoryMap.get(targetItem.id),
        type: moveType,
        quantity: qty,
        unitCostEGP: moveCost !== '' ? Math.max(0, Number(moveCost) || 0) : undefined,
        minStockAlert: Math.max(0, Number(minAlert) || 0),
        notes: moveNotes || undefined,
        recordAsExpense: moveType === 'in' ? recordAsExpense : false,
      });
      setMoveQty('1');
      setMoveNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickUpdateMinAlert = async (row: (typeof combinedRows)[number], nextMin: number) => {
    await saveInventoryItem({
      itemId: row.item.id,
      itemNameAr: row.item.nameAr,
      itemNameEn: row.item.nameEn,
      supplierId: row.inv?.supplierId || row.item.supplierId,
      supplierName: row.inv?.supplierName || row.item.supplierName,
      supplierPriceEGP: row.supplierPriceEGP,
      stockQty: row.stockQty,
      minStockAlert: Math.max(0, nextMin),
    });
  };

  const movementLabel = (t: InventoryMovement['type']) => {
    if (t === 'in') return isAr ? 'وارد للمخزن' : 'Stock In';
    if (t === 'out') return isAr ? 'صرف يدوي' : 'Manual Out';
    if (t === 'invoice_deduct') return isAr ? 'سحب تلقائي (فاتورة)' : 'Invoice Auto-Deduct';
    return isAr ? 'استرجاع فاتورة' : 'Invoice Restore';
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold flex items-center gap-2">
          <PackageCheck className="w-5 h-5 text-[#00B4D8]" />
          <span>{isAr ? 'إدارة المخزون والأرصدة (مربوط بالفواتير)' : 'Warehouse Inventory & Stock'}</span>
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
          {isAr
            ? 'متابعة رصيد كل بند بسعر المورد (سري) وسعر المستهلك، مع السحب التلقائي لجميع بنود الفاتورة فور دفع جزء من المبلغ أو السداد الكامل.'
            : 'Track warehouse stock with private supplier cost vs consumer price, plus automatic deduction when invoices are partially or fully paid.'}
        </p>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
            {isAr ? 'إجمالي الأصناف / القطع' : 'SKUs / Total Units'}
          </div>
          <div className="font-tech text-lg font-extrabold mt-1 tabular-nums">
            {kpis.totalSku} <span className="text-xs font-normal text-slate-500">({kpis.totalUnits})</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
            {isAr ? 'قيمة المخزون (سعر المورد)' : 'Stock Value (Cost)'}
          </div>
          <div className="font-tech text-lg font-extrabold text-amber-700 dark:text-amber-300 mt-1 tabular-nums">
            {kpis.totalCostValue.toLocaleString()} EGP
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-[#00B4D8]">
            {isAr ? 'قيمة المخزون (سعر المستهلك)' : 'Stock Value (Retail)'}
          </div>
          <div className="font-tech text-lg font-extrabold text-[#00B4D8] mt-1 tabular-nums">
            {kpis.totalSellingValue.toLocaleString()} EGP
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold text-red-600 dark:text-red-400">
            {isAr ? 'أصناف منخفضة / نفدت' : 'Low / Out of Stock'}
          </div>
          <div className="font-tech text-lg font-extrabold text-red-600 dark:text-red-400 mt-1 tabular-nums flex items-center gap-1.5">
            {kpis.lowCount > 0 && <AlertTriangle className="w-4 h-4" />}
            <span>{kpis.lowCount}</span>
          </div>
        </div>
      </div>

      {/* Add / Withdraw Stock Form */}
      <form
        onSubmit={handleSubmitMovement}
        className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold">
            {isAr ? 'حركة مخزون يدوية (إضافة وارد / سحب رصيد)' : 'Manual Stock Adjustment'}
          </span>
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#0B1D2E] rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setMoveType('in')}
              className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer inline-flex items-center gap-1 ${
                moveType === 'in'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <ArrowDownCircle className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة رصيد (وارد)' : 'Add Stock'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMoveType('out')}
              className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer inline-flex items-center gap-1 ${
                moveType === 'out'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              <span>{isAr ? 'سحب رصيد (صرف)' : 'Withdraw'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'اختيار البند من المخزون *' : 'Select Item *'}
            </label>
            <select
              required
              value={selectedItemId}
              onChange={(e) => handleSelectItemForMove(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            >
              <option value="">{isAr ? '-- اختر البند --' : '-- Select Item --'}</option>
              {combinedRows.map((r) => (
                <option key={r.item.id} value={r.item.id}>
                  {isAr ? r.item.nameAr : r.item.nameEn} ({isAr ? 'الرصيد:' : 'Stock:'} {r.stockQty})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'الكمية *' : 'Quantity *'}
            </label>
            <input
              type="number"
              min={1}
              required
              value={moveQty}
              onChange={(e) => setMoveQty(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'سعر المورد للوحدة (ج.م)' : 'Supplier Cost (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={moveCost}
              onChange={(e) => setMoveCost(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'حد التنبيه لنقص الرصيد' : 'Low Stock Alert'}
            </label>
            <input
              type="number"
              min={0}
              value={minAlert}
              onChange={(e) => setMinAlert(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'ملاحظات الحركة (رقم أذن / اسم مشروع)' : 'Movement Notes'}
            </label>
            <input
              type="text"
              value={moveNotes}
              onChange={(e) => setMoveNotes(e.target.value)}
              placeholder={isAr ? 'توريد دفعة جديدة من المورد / صرف موقع...' : 'Supplier batch / site issue'}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
        </div>

        {moveType === 'in' && (
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={recordAsExpense}
              onChange={(e) => setRecordAsExpense(e.target.checked)}
              className="accent-[#00B4D8] w-4 h-4"
            />
            <span>
              {isAr
                ? 'تسجيل إجمالي تكلفة التوريد تلقائياً كمشتريات في حساب الصادر والأرباح'
                : 'Auto-record purchase cost as outbound supplier purchase in Finance ledger'}
            </span>
          </label>
        )}

        <button
          type="submit"
          disabled={submitting || !selectedItemId}
          className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {moveType === 'in' ? (
            <ArrowDownCircle className="w-4 h-4" />
          ) : (
            <ArrowUpCircle className="w-4 h-4" />
          )}
          <span>
            {moveType === 'in'
              ? isAr
                ? 'تأكيد إضافة الرصيد للمخزن'
                : 'Confirm Stock Addition'
              : isAr
              ? 'تأكيد سحب الرصيد من المخزن'
              : 'Confirm Stock Withdrawal'}
          </span>
        </button>
      </form>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isAr ? 'بحث باسم البند أو المورد...' : 'Search item or supplier...'}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] dark:bg-[#102A43] rounded-lg border border-slate-200 dark:border-slate-700 self-start">
          {(
            [
              { id: 'all', ar: 'الكل', en: 'All' },
              { id: 'in_stock', ar: 'متوفر', en: 'In Stock' },
              { id: 'low', ar: 'منخفض / نفد', en: 'Low / Empty' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStockFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer ${
                stockFilter === f.id
                  ? 'bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isAr ? f.ar : f.en}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Stock Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
        <table className="w-full text-xs text-start">
          <thead className="bg-[#F1F5F9] dark:bg-[#102A43] border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="p-3">{isAr ? 'البند والمورد' : 'Item & Supplier'}</th>
              <th className="p-3 text-center">{isAr ? 'الرصيد بالمخزن' : 'Stock Qty'}</th>
              <th className="p-3 text-end">{isAr ? 'سعر المورد (سري)' : 'Supplier Cost'}</th>
              <th className="p-3 text-end">{isAr ? 'سعر المستهلك' : 'Consumer Price'}</th>
              <th className="p-3 text-end">{isAr ? 'قيمة الرصيد (تكلفة / بيع)' : 'Value (Cost / Retail)'}</th>
              <th className="p-3 text-center">{isAr ? 'حركة سريعة' : 'Quick Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700 tabular-nums">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  {isAr ? 'لا توجد بنود مطابقة.' : 'No matching inventory items.'}
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.item.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="p-3">
                    <div className="font-bold text-sm">{isAr ? row.item.nameAr : row.item.nameEn}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-300">
                      {row.item.category}
                      {row.item.supplierName ? ` · ${row.item.supplierName}` : ''}
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <div
                      className={`font-tech text-sm font-extrabold ${
                        row.stockQty === 0
                          ? 'text-red-600 dark:text-red-400'
                          : row.isLow
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {row.stockQty}{' '}
                      <span className="text-[10px] font-normal">
                        {isAr ? row.item.unitLabelAr || 'قطعة' : row.item.unitLabelEn || 'unit'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {row.stockQty === 0
                        ? isAr
                          ? 'نفد الرصيد'
                          : 'Out of stock'
                        : row.isLow
                        ? isAr
                          ? 'رصيد منخفض'
                          : 'Low stock'
                        : isAr
                        ? 'متوفر'
                        : 'In stock'}
                      {' · '}
                      <button
                        type="button"
                        onClick={() => handleQuickUpdateMinAlert(row, row.minStockAlert + 1)}
                        className="underline cursor-pointer"
                        title={isAr ? 'حد التنبيه' : 'Alert threshold'}
                      >
                        {isAr ? `تنبيه ≤ ${row.minStockAlert}` : `Alert ≤ ${row.minStockAlert}`}
                      </button>
                    </div>
                  </td>
                  <td className="p-3 text-end font-tech font-semibold text-amber-700 dark:text-amber-300">
                    {row.supplierPriceEGP.toLocaleString()} EGP
                  </td>
                  <td className="p-3 text-end font-tech font-bold text-[#00B4D8]">
                    {row.sellingPriceEGP.toLocaleString()} EGP
                  </td>
                  <td className="p-3 text-end font-tech">
                    <div className="text-amber-700 dark:text-amber-300">
                      {row.totalCostValue.toLocaleString()} EGP
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {row.totalSellingValue.toLocaleString()} EGP
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSelectItemForMove(row.item.id, 'in')}
                        className="px-2.5 py-1.5 text-[11px] font-bold rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      >
                        + {isAr ? 'وارد' : 'In'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectItemForMove(row.item.id, 'out')}
                        className="px-2.5 py-1.5 text-[11px] font-bold rounded bg-red-600/15 text-red-700 dark:text-red-300 cursor-pointer"
                      >
                        - {isAr ? 'سحب' : 'Out'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Recent Stock Movements Log */}
      <div className="space-y-2">
        <h4 className="text-sm font-bold">
          {isAr ? 'سجل حركات المخزون (الوارد والصرف التلقائي واليدوي)' : 'Recent Stock Movements'}
        </h4>
        {movements.length === 0 ? (
          <div className="p-5 text-center text-xs text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl">
            {isAr ? 'لا توجد حركات مخزون مسجلة بعد.' : 'No stock movements logged yet.'}
          </div>
        ) : (
          <div className="space-y-1.5 max-h-72 overflow-y-auto">
            {movements.slice(0, 40).map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums"
              >
                <div>
                  <span
                    className={`font-bold me-2 ${
                      m.type === 'in' || m.type === 'invoice_restore'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {m.type === 'in' || m.type === 'invoice_restore' ? `+${m.quantity}` : `-${m.quantity}`}
                  </span>
                  <span className="font-bold">{m.itemName || m.itemId}</span>
                  <span className="text-slate-500 ms-2">
                    · {movementLabel(m.type)}
                    {m.invoiceNumber ? ` (${m.invoiceNumber})` : ''}
                  </span>
                  {m.notes && <div className="text-[11px] text-slate-500 mt-0.5">{m.notes}</div>}
                </div>
                <div className="font-tech text-[11px] text-slate-500 text-end">
                  <div>
                    {m.previousQty} → <strong>{m.newQty}</strong>
                  </div>
                  <div>{(m.createdAt || '').slice(0, 16).replace('T', ' ')}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
