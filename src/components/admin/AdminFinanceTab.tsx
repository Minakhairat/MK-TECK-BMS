import React, { useState, useMemo } from 'react';
import { Wallet, Plus, Pencil, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import {
  CalculatorItem,
  FinanceCategory,
  FinanceEntry,
  FinanceEntryType,
  Language,
  MKInventoryItem,
  MKInvoice,
  PaymentMethod,
} from '../../types';
import { saveFinanceEntry, deleteFinanceEntry } from '../../services/mkTeckService';

interface AdminFinanceTabProps {
  lang: Language;
  entries: FinanceEntry[];
  invoices: MKInvoice[];
  calculatorItems: CalculatorItem[];
  inventoryItems: MKInventoryItem[];
}

export const AdminFinanceTab: React.FC<AdminFinanceTabProps> = ({
  lang,
  entries,
  invoices,
  calculatorItems,
  inventoryItems,
}) => {
  const isAr = lang === 'ar';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [entryType, setEntryType] = useState<FinanceEntryType>('expense');
  const [category, setCategory] = useState<FinanceCategory>('operational_expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [notes, setNotes] = useState('');

  const [monthFilter, setMonthFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FinanceEntryType | FinanceCategory>('all');

  const inventoryCostMap = useMemo(() => {
    const map = new Map<string, number>();
    inventoryItems.forEach((inv) => map.set(inv.itemId, inv.supplierPriceEGP));
    return map;
  }, [inventoryItems]);

  const catalogByNameMap = useMemo(() => {
    const map = new Map<string, string>();
    calculatorItems.forEach((ci) => {
      map.set(ci.nameAr.trim().toLowerCase(), ci.id);
      map.set(ci.nameEn.trim().toLowerCase(), ci.id);
    });
    return map;
  }, [calculatorItems]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.entryDate?.length >= 7) set.add(e.entryDate.slice(0, 7));
    });
    invoices.forEach((inv) => {
      if (inv.issueDate?.length >= 7) set.add(inv.issueDate.slice(0, 7));
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [entries, invoices]);

  // Calculate financial totals (matching monthFilter)
  const summary = useMemo(() => {
    const matchMonth = (date?: string) =>
      monthFilter === 'all' || (date || '').startsWith(monthFilter);

    const periodInvoices = invoices.filter((i) => matchMonth(i.issueDate));
    const periodEntries = entries.filter((e) => matchMonth(e.entryDate));

    let invoicePaidIncome = 0;
    let invoiceReceivables = 0;
    let invoiceBilledTotal = 0;
    let invoiceCogsAtSupplierCost = 0;

    periodInvoices.forEach((inv) => {
      const paid = Math.max(0, Number(inv.paidEGP) || 0);
      const total = Math.max(0, Number(inv.totalEGP) || 0);
      const due =
        inv.balanceDueEGP !== undefined
          ? Math.max(0, Number(inv.balanceDueEGP) || 0)
          : Math.max(0, total - paid);

      invoicePaidIncome += paid;
      invoiceReceivables += due;
      invoiceBilledTotal += total;

      if (inv.paymentStatus === 'partial' || inv.paymentStatus === 'paid') {
        (inv.items || []).forEach((line) => {
          const itemId =
            line.itemId || catalogByNameMap.get(line.description.trim().toLowerCase());
          const supplierUnitCost = itemId ? inventoryCostMap.get(itemId) ?? 0 : 0;
          invoiceCogsAtSupplierCost += (Number(line.quantity) || 0) * supplierUnitCost;
        });
      }
    });

    let manualIncome = 0;
    let salariesTotal = 0;
    let expensesTotal = 0;
    let purchasesTotal = 0;

    periodEntries.forEach((e) => {
      const amt = Math.max(0, Number(e.amountEGP) || 0);
      if (e.type === 'income') {
        manualIncome += amt;
      } else {
        if (e.category === 'salary') salariesTotal += amt;
        else if (e.category === 'supplier_purchase') purchasesTotal += amt;
        else expensesTotal += amt;
      }
    });

    const totalInbound = invoicePaidIncome + manualIncome;
    const totalOutbound = salariesTotal + expensesTotal + purchasesTotal;
    const netCashFlow = totalInbound - totalOutbound;
    const operatingCosts = salariesTotal + expensesTotal;
    const netAccountingProfit =
      totalInbound - invoiceCogsAtSupplierCost - operatingCosts;

    return {
      invoicePaidIncome,
      invoiceReceivables,
      invoiceBilledTotal,
      invoiceCogsAtSupplierCost,
      manualIncome,
      salariesTotal,
      expensesTotal,
      purchasesTotal,
      totalInbound,
      totalOutbound,
      netCashFlow,
      netAccountingProfit,
      periodEntries,
      periodInvoices,
    };
  }, [entries, invoices, monthFilter, catalogByNameMap, inventoryCostMap]);

  const filteredEntries = useMemo(() => {
    return summary.periodEntries.filter((e) => {
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'income' || categoryFilter === 'expense') {
        return e.type === categoryFilter;
      }
      return e.category === categoryFilter;
    });
  }, [summary.periodEntries, categoryFilter]);

  const handleTypeChange = (nextType: FinanceEntryType) => {
    setEntryType(nextType);
    setCategory(nextType === 'income' ? 'project_income' : 'operational_expense');
  };

  const resetForm = () => {
    setEditingId(null);
    setEntryDate(new Date().toISOString().slice(0, 10));
    setEntryType('expense');
    setCategory('operational_expense');
    setTitle('');
    setAmount('');
    setPaymentMethod('cash');
    setNotes('');
  };

  const handleEdit = (entry: FinanceEntry) => {
    setEditingId(entry.id);
    setEntryDate(entry.entryDate);
    setEntryType(entry.type);
    setCategory(entry.category);
    setTitle(entry.title);
    setAmount(String(entry.amountEGP));
    setPaymentMethod(entry.paymentMethod || 'cash');
    setNotes(entry.notes || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = Math.max(0, Number(amount) || 0);
    if (!title.trim() || numericAmt <= 0) return;
    const existing = editingId ? entries.find((item) => item.id === editingId) : null;

    await saveFinanceEntry({
      id: editingId || `fin_${Date.now()}`,
      entryDate: entryDate || new Date().toISOString().slice(0, 10),
      type: entryType,
      category,
      title,
      amountEGP: numericAmt,
      paymentMethod,
      notes: notes || undefined,
      createdAt: existing?.createdAt,
      createdBy: existing?.createdBy,
    });
    resetForm();
  };

  const categoryLabel = (cat: FinanceCategory) => {
    const map: Record<FinanceCategory, { ar: string; en: string }> = {
      project_income: { ar: 'وارد / دفعة مشروع', en: 'Project Income' },
      maintenance_income: { ar: 'صيانة / معاينة', en: 'Maintenance / Survey' },
      other_income: { ar: 'وارد آخر', en: 'Other Income' },
      supplier_purchase: { ar: 'مشتريات وموردين', en: 'Supplier Purchase' },
      salary: { ar: 'مرتبات وأجور', en: 'Salaries & Wages' },
      operational_expense: { ar: 'مصروفات تشغيل', en: 'Operational Expense' },
      transport: { ar: 'انتقالات وشحن', en: 'Transport & Shipping' },
      other_expense: { ar: 'صادر آخر', en: 'Other Expense' },
    };
    return isAr ? map[cat].ar : map[cat].en;
  };

  const methodLabel = (pm?: PaymentMethod) => {
    const map: Record<PaymentMethod, { ar: string; en: string }> = {
      cash: { ar: 'نقدي (كاش)', en: 'Cash' },
      bank_transfer: { ar: 'تحويل بنكي', en: 'Bank Transfer' },
      instapay: { ar: 'إنستاباي', en: 'InstaPay' },
      vodafone_cash: { ar: 'فودافون كاش', en: 'Vodafone Cash' },
      check: { ar: 'شيك', en: 'Check' },
    };
    return pm ? (isAr ? map[pm].ar : map[pm].en) : isAr ? 'نقدي' : 'Cash';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Wallet className="w-5 h-5 text-[#00B4D8]" />
            <span>
              {isAr
                ? 'حسابات الصادر والوارد والمصروفات والمرتبات والأرباح'
                : 'Treasury, Expenses, Salaries & Profit Ledger'}
            </span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            {isAr
              ? 'تجميع تلقائي لتحصيلات الفواتير وتكلفة البنود بسعر المورد، مع خصم المصروفات والمرتبات والمشتريات وحساب صافي الربح.'
              : 'Auto-tracks invoice collections and supplier COGS alongside manual outbound expenses, salaries, and net profit.'}
          </p>
        </div>

        <div>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="px-3 py-2 text-xs font-tech rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
          >
            <option value="all">{isAr ? 'كل الفترات (الإجمالي العام)' : 'All Periods'}</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Executive Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-1">
          <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            {isAr ? 'إجمالي الوارد المحصل' : 'Total Inbound Cash'}
          </div>
          <div className="font-tech text-lg font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {summary.totalInbound.toLocaleString()} EGP
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-300 font-tech">
            {isAr ? 'فواتير:' : 'Invoices:'} {summary.invoicePaidIncome.toLocaleString()} ·{' '}
            {isAr ? 'وارد إضافي:' : 'Manual:'} {summary.manualIncome.toLocaleString()}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-1">
          <div className="text-[11px] font-bold text-red-600 dark:text-red-400">
            {isAr ? 'إجمالي الصادر (مصروفات/مرتبات/شراء)' : 'Total Outbound'}
          </div>
          <div className="font-tech text-lg font-extrabold text-red-600 dark:text-red-400 tabular-nums">
            {summary.totalOutbound.toLocaleString()} EGP
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-300 font-tech">
            {isAr ? 'مرتبات:' : 'Salaries:'} {summary.salariesTotal.toLocaleString()} ·{' '}
            {isAr ? 'مصروفات:' : 'Exp:'} {summary.expensesTotal.toLocaleString()} ·{' '}
            {isAr ? 'مشتريات:' : 'PO:'} {summary.purchasesTotal.toLocaleString()}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-1">
          <div className="text-[11px] font-bold text-[#00B4D8]">
            {isAr ? 'صافي رصيد الخزينة (الوارد - الصادر)' : 'Net Cash Flow'}
          </div>
          <div className="font-tech text-lg font-extrabold text-[#00B4D8] tabular-nums">
            {summary.netCashFlow.toLocaleString()} EGP
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-300 font-tech">
            {isAr ? 'مستحقات عملاء آجلة:' : 'Receivables:'}{' '}
            {summary.invoiceReceivables.toLocaleString()} EGP
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#102A43] text-white border border-[#00B4D8]/40 space-y-1">
          <div className="text-[11px] font-bold text-slate-300">
            {isAr ? 'صافي الربح (بعد المورد والمرتبات والمصروفات)' : 'Net Profit (After COGS & OpEx)'}
          </div>
          <div
            className={`font-tech text-lg font-extrabold tabular-nums ${
              summary.netAccountingProfit >= 0 ? 'text-[#00B4D8]' : 'text-red-300'
            }`}
          >
            {summary.netAccountingProfit.toLocaleString()} EGP
          </div>
          <div className="text-[10px] text-slate-300 font-tech">
            {isAr ? 'تكلفة بنود الفواتير:' : 'COGS:'}{' '}
            {summary.invoiceCogsAtSupplierCost.toLocaleString()} EGP
          </div>
        </div>
      </div>

      {/* Add / Edit Finance Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold">
            {editingId
              ? isAr
                ? 'تعديل قيد مالي'
                : 'Edit Financial Entry'
              : isAr
              ? 'تسجيل حركة مالية (وارد / صادر / مصروفات / مرتبات)'
              : 'Record Cash In / Out / Expense / Salary'}
          </span>
          <div className="flex items-center gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-500 hover:underline cursor-pointer"
              >
                {isAr ? 'إلغاء التعديل' : 'Cancel'}
              </button>
            )}
            <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#0B1D2E] rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer inline-flex items-center gap-1 ${
                  entryType === 'income'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{isAr ? 'وارد (+)' : 'Inbound (+)'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer inline-flex items-center gap-1 ${
                  entryType === 'expense'
                    ? 'bg-red-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>{isAr ? 'صادر / مصروف (-)' : 'Outbound (-)'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'البند / التصنيف *' : 'Category *'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FinanceCategory)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            >
              {entryType === 'income' ? (
                <>
                  <option value="project_income">{isAr ? 'وارد / دفعة مشروع' : 'Project Income'}</option>
                  <option value="maintenance_income">{isAr ? 'صيانة / معاينة' : 'Maintenance / Survey'}</option>
                  <option value="other_income">{isAr ? 'وارد آخر' : 'Other Income'}</option>
                </>
              ) : (
                <>
                  <option value="operational_expense">{isAr ? 'مصروفات تشغيلية / إيجار / أدوات' : 'Operational Expense'}</option>
                  <option value="salary">{isAr ? 'مرتبات وأجور فنيين' : 'Salaries & Wages'}</option>
                  <option value="supplier_purchase">{isAr ? 'مشتريات بضاعة وموردين' : 'Supplier Purchase'}</option>
                  <option value="transport">{isAr ? 'انتقالات وشحن ونثريات' : 'Transport & Shipping'}</option>
                  <option value="other_expense">{isAr ? 'صادر آخر' : 'Other Expense'}</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'البيان / الوصف *' : 'Description *'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                entryType === 'expense'
                  ? isAr
                    ? 'مثال: مرتب فني تركيبات / فاتورة مورد...'
                    : 'e.g. Technician salary / Supplier invoice'
                  : isAr
                  ? 'مثال: تحصيل عقد صيانة شهرية'
                  : 'e.g. Monthly SLA collection'
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'المبلغ (ج.م) *' : 'Amount (EGP) *'}
            </label>
            <input
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'التاريخ' : 'Date'}
            </label>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'طريقة الدفع / الخزينة' : 'Payment Method'}
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            >
              <option value="cash">{isAr ? 'نقدي (كاش)' : 'Cash'}</option>
              <option value="instapay">{isAr ? 'إنستاباي' : 'InstaPay'}</option>
              <option value="vodafone_cash">{isAr ? 'فودافون كاش' : 'Vodafone Cash'}</option>
              <option value="bank_transfer">{isAr ? 'تحويل بنكي' : 'Bank Transfer'}</option>
              <option value="check">{isAr ? 'شيك' : 'Check'}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'ملاحظات إضافية' : 'Notes'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>
            {editingId
              ? isAr
                ? 'حفظ تعديل القيد'
                : 'Update Entry'
              : isAr
              ? 'إضافة القيد للحسابات'
              : 'Save Financial Entry'}
          </span>
        </button>
      </form>

      {/* Auto-Synced Invoice Collections Summary */}
      {summary.periodInvoices.some((i) => (i.paidEGP || 0) > 0) && (
        <div className="space-y-2">
          <h4 className="text-sm font-bold">
            {isAr ? 'تحصيلات الفواتير المسددة / الجزئية (مُرحّلة تلقائياً للوارد)' : 'Auto-Synced Invoice Collections'}
          </h4>
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-xs text-start">
              <thead className="bg-[#F1F5F9] dark:bg-[#102A43] border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3">{isAr ? 'الفاتورة والعميل' : 'Invoice & Client'}</th>
                  <th className="p-3 text-end">{isAr ? 'إجمالي الفاتورة' : 'Total'}</th>
                  <th className="p-3 text-end">{isAr ? 'المحصل (وارد)' : 'Collected'}</th>
                  <th className="p-3 text-end">{isAr ? 'تكلفة البنود (مورد)' : 'Supplier Cost'}</th>
                  <th className="p-3 text-end">{isAr ? 'ربح الفاتورة' : 'Margin'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 tabular-nums">
                {summary.periodInvoices
                  .filter((inv) => (inv.paidEGP || 0) > 0)
                  .map((inv) => {
                    const cost = (inv.items || []).reduce((s, line) => {
                      const itemId =
                        line.itemId || catalogByNameMap.get(line.description.trim().toLowerCase());
                      return s + (Number(line.quantity) || 0) * (itemId ? inventoryCostMap.get(itemId) ?? 0 : 0);
                    }, 0);
                    const paid = inv.paidEGP || 0;
                    const invMargin = inv.totalEGP - cost;
                    return (
                      <tr key={inv.id}>
                        <td className="p-3">
                          <span className="font-tech font-bold text-[#00B4D8] me-2">
                            {inv.invoiceNumber}
                          </span>
                          <span className="font-semibold">{inv.clientName}</span>
                          <span className="text-slate-500 ms-2">· {inv.issueDate}</span>
                        </td>
                        <td className="p-3 text-end font-tech">{inv.totalEGP.toLocaleString()} EGP</td>
                        <td className="p-3 text-end font-tech font-bold text-emerald-600 dark:text-emerald-400">
                          +{paid.toLocaleString()} EGP
                        </td>
                        <td className="p-3 text-end font-tech text-amber-700 dark:text-amber-300">
                          {cost.toLocaleString()} EGP
                        </td>
                        <td className="p-3 text-end font-tech font-bold">
                          {invMargin.toLocaleString()} EGP
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Ledger Entries with Filter */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold">
            {isAr ? 'دفتر الصادر والوارد (المصروفات والمرتبات والمشتريات)' : 'Ledger Entries'}
          </h4>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] dark:bg-[#102A43] rounded-lg border border-slate-200 dark:border-slate-700">
            {(
              [
                { id: 'all', ar: 'الكل', en: 'All' },
                { id: 'income', ar: 'الوارد', en: 'Inbound' },
                { id: 'expense', ar: 'الصادر', en: 'Outbound' },
                { id: 'salary', ar: 'المرتبات', en: 'Salaries' },
                { id: 'operational_expense', ar: 'المصروفات', en: 'Expenses' },
                { id: 'supplier_purchase', ar: 'المشتريات', en: 'Purchases' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCategoryFilter(f.id)}
                className={`px-2.5 py-1 text-xs font-bold rounded cursor-pointer ${
                  categoryFilter === f.id
                    ? 'bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isAr ? f.ar : f.en}
              </button>
            ))}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl">
            {isAr ? 'لا توجد قيود مسجلة في هذا التصنيف.' : 'No ledger entries in this filter.'}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">{entry.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-300">
                    <span className="font-tech">{entry.entryDate}</span> ·{' '}
                    <span>{categoryLabel(entry.category)}</span> ·{' '}
                    <span>{methodLabel(entry.paymentMethod)}</span>
                    {entry.notes ? ` · ${entry.notes}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-tech font-extrabold text-sm tabular-nums ${
                      entry.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {entry.type === 'income' ? '+' : '-'}
                    {entry.amountEGP.toLocaleString()} EGP
                  </span>
                  <button
                    type="button"
                    onClick={() => handleEdit(entry)}
                    className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteFinanceEntry(entry.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
