import React, { useState, useMemo } from 'react';
import { Eye, Pencil, Printer, Trash2, Plus } from 'lucide-react';
import {
  CalculatorItem,
  DocumentLineItem,
  Language,
  MKCustomer,
  MKInvoice,
} from '../../types';
import { saveInvoice, deleteInvoice } from '../../services/mkTeckService';

interface AdminInvoicesTabProps {
  lang: Language;
  invoices: MKInvoice[];
  customers: MKCustomer[];
  calculatorItems: CalculatorItem[];
  onPreview: (inv: MKInvoice) => void;
  onQuickPrint: (inv: MKInvoice) => void;
}

export const AdminInvoicesTab: React.FC<AdminInvoicesTabProps> = ({
  lang,
  invoices,
  customers,
  calculatorItems,
  onPreview,
  onQuickPrint,
}) => {
  const isAr = lang === 'ar';
  const [editingInvId, setEditingInvId] = useState<string | null>(null);
  const [invNumber, setInvNumber] = useState('');
  const [invIssueDate, setInvIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [customerId, setCustomerId] = useState('');
  const [invClientName, setInvClientName] = useState('');
  const [invClientPhone, setInvClientPhone] = useState('');
  const [invClientEmail, setInvClientEmail] = useState('');
  const [invProjectTitle, setInvProjectTitle] = useState('');
  const [items, setItems] = useState<DocumentLineItem[]>([
    { description: '', unit: 'قطعة', quantity: 1, unitPriceEGP: 0, lineTotalEGP: 0 },
  ]);
  const [catalogPickId, setCatalogPickId] = useState('');
  const [invHardware, setInvHardware] = useState('0');
  const [invInstall, setInvInstall] = useState('0');
  const [invSoftware, setInvSoftware] = useState('0');
  const [invDiscount, setInvDiscount] = useState('0');
  const [invPaid, setInvPaid] = useState('0');
  const [invNotes, setInvNotes] = useState('');

  const invoiceLiveTotals = useMemo(() => {
    const itemsSubtotal = items.reduce((s, r) => s + r.lineTotalEGP, 0);
    const hw = Math.max(0, Number(invHardware) || 0);
    const ins = Math.max(0, Number(invInstall) || 0);
    const sw = Math.max(0, Number(invSoftware) || 0);
    const disc = Math.max(0, Number(invDiscount) || 0);
    const total = Math.max(0, itemsSubtotal + hw + ins + sw - disc);
    const paid = Math.max(0, Number(invPaid) || 0);
    const balance = Math.max(0, total - paid);
    const status: MKInvoice['paymentStatus'] =
      balance === 0 && total > 0 ? 'paid' : paid > 0 ? 'partial' : 'unpaid';
    return { itemsSubtotal, hw, ins, sw, disc, total, paid, balance, status };
  }, [items, invHardware, invInstall, invSoftware, invDiscount, invPaid]);

  const resetForm = () => {
    setEditingInvId(null);
    setInvNumber('');
    setInvIssueDate(new Date().toISOString().slice(0, 10));
    setCustomerId('');
    setInvClientName('');
    setInvClientPhone('');
    setInvClientEmail('');
    setInvProjectTitle('');
    setItems([{ description: '', unit: 'قطعة', quantity: 1, unitPriceEGP: 0, lineTotalEGP: 0 }]);
    setCatalogPickId('');
    setInvHardware('0');
    setInvInstall('0');
    setInvSoftware('0');
    setInvDiscount('0');
    setInvPaid('0');
    setInvNotes('');
  };

  const handleSelectCustomer = (cid: string) => {
    setCustomerId(cid);
    const cust = customers.find((c) => c.id === cid);
    if (cust) {
      setInvClientName(cust.name);
      setInvClientPhone(cust.phone);
      setInvClientEmail(cust.email || '');
      if (!invProjectTitle && cust.companyOrBuilding) {
        setInvProjectTitle(cust.companyOrBuilding);
      }
    }
  };

  const handleEdit = (inv: MKInvoice) => {
    setEditingInvId(inv.id);
    setInvNumber(inv.invoiceNumber);
    setInvIssueDate(inv.issueDate);
    setCustomerId(inv.customerId || '');
    setInvClientName(inv.clientName);
    setInvClientPhone(inv.clientPhone || '');
    setInvClientEmail(inv.clientEmail || '');
    setInvProjectTitle(inv.projectTitle);
    setItems(
      inv.items && inv.items.length > 0
        ? inv.items
        : [{ description: '', unit: 'قطعة', quantity: 1, unitPriceEGP: 0, lineTotalEGP: 0 }]
    );
    setInvHardware(String(inv.hardwareTotalEGP ?? 0));
    setInvInstall(String(inv.installationTotalEGP ?? 0));
    setInvSoftware(String(inv.softwareTotalEGP ?? 0));
    setInvDiscount(String(inv.discountEGP ?? 0));
    setInvPaid(String(inv.paidEGP ?? 0));
    setInvNotes(inv.notes || '');
  };

  const addItemFromCatalog = () => {
    const ci = calculatorItems.find((c) => c.id === catalogPickId);
    if (!ci) return;
    setItems((prev) => {
      const cleaned = prev.filter((r) => r.description.trim() !== '');
      return [
        ...cleaned,
        {
          itemId: ci.id,
          description: isAr ? ci.nameAr : ci.nameEn,
          unit: isAr ? ci.unitLabelAr || 'قطعة' : ci.unitLabelEn || 'pcs',
          quantity: 1,
          unitPriceEGP: ci.unitPriceEGP,
          lineTotalEGP: ci.unitPriceEGP,
        },
      ];
    });
    setCatalogPickId('');
  };

  const addBlankRow = () => {
    setItems((prev) => [
      ...prev,
      { description: '', unit: 'قطعة', quantity: 1, unitPriceEGP: 0, lineTotalEGP: 0 },
    ]);
  };

  const updateRow = (idx: number, patch: Partial<DocumentLineItem>) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        next.lineTotalEGP = Math.round(
          Math.max(0, Number(next.quantity) || 0) * Math.max(0, Number(next.unitPriceEGP) || 0)
        );
        return next;
      })
    );
  };

  const removeRow = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invClientName.trim() || !invProjectTitle.trim()) return;
    const validItems = items.filter((r) => r.description.trim());
    const { itemsSubtotal, hw, ins, sw, disc, total, paid, balance, status } = invoiceLiveTotals;
    const existingInv = editingInvId ? invoices.find((i) => i.id === editingInvId) : null;

    await saveInvoice(
      {
        id: editingInvId || `inv_${Date.now()}`,
        invoiceNumber:
          invNumber.trim() ||
          `MK-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`,
        issueDate: invIssueDate || new Date().toISOString().slice(0, 10),
        customerId: customerId || undefined,
        clientName: invClientName,
        clientPhone: invClientPhone || undefined,
        clientEmail: invClientEmail || undefined,
        projectTitle: invProjectTitle,
        items: validItems,
        subtotalEGP: itemsSubtotal,
        hardwareTotalEGP: hw,
        installationTotalEGP: ins,
        softwareTotalEGP: sw,
        discountEGP: disc,
        totalEGP: total,
        paidEGP: paid,
        balanceDueEGP: balance,
        paymentStatus: status,
        stockDeducted: existingInv?.stockDeducted,
        notes: invNotes || undefined,
        createdAt: existingInv?.createdAt,
      },
      calculatorItems
    );
    resetForm();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">
            {editingInvId
              ? isAr
                ? 'تعديل الفاتورة التفصيلية'
                : 'Edit Detailed Invoice'
              : isAr
              ? 'إصدار فاتورة تفصيلية بالبنود'
              : 'Issue Detailed Itemized Invoice'}
          </h3>
          {editingInvId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-500 hover:underline cursor-pointer"
            >
              {isAr ? 'إلغاء التعديل' : 'Cancel Edit'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'اختيار عميل مسجل (اختياري)' : 'Pick Registered Customer'}
            </label>
            <select
              value={customerId}
              onChange={(e) => handleSelectCustomer(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            >
              <option value="">{isAr ? '-- إدخال يدوي أو اختر عميل --' : '-- Manual / Select --'}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'رقم الفاتورة (تلقائي لو فارغ)' : 'Invoice Number'}
            </label>
            <input
              type="text"
              value={invNumber}
              onChange={(e) => setInvNumber(e.target.value)}
              placeholder={`MK-${new Date().getFullYear()}-001`}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'تاريخ الإصدار' : 'Issue Date'}
            </label>
            <input
              type="date"
              value={invIssueDate}
              onChange={(e) => setInvIssueDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'اسم العميل / العمارة *' : 'Client Name *'}
            </label>
            <input
              type="text"
              required
              value={invClientName}
              onChange={(e) => setInvClientName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'رقم هاتف العميل' : 'Client Phone'}
            </label>
            <input
              type="text"
              value={invClientPhone}
              onChange={(e) => setInvClientPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'إيميل العميل (للعرض في بوابته)' : 'Client Email'}
            </label>
            <input
              type="email"
              value={invClientEmail}
              onChange={(e) => setInvClientEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'بيان المشروع / الفاتورة *' : 'Project / Invoice Scope *'}
            </label>
            <input
              type="text"
              required
              value={invProjectTitle}
              onChange={(e) => setInvProjectTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
        </div>

        {/* Itemized Invoice Lines Builder */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#00B4D8]">
              {isAr
                ? 'بنود الفاتورة التفصيلية (كل جهاز / صنف بسعر القطعة والإجمالي)'
                : 'Itemized Invoice Lines (Qty × Unit Price = Line Total)'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={catalogPickId}
                onChange={(e) => setCatalogPickId(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
              >
                <option value="">
                  {isAr ? '-- إضافة من المنتجات المسعرة --' : '-- Pick from catalog --'}
                </option>
                {calculatorItems.map((ci) => (
                  <option key={ci.id} value={ci.id}>
                    {isAr ? ci.nameAr : ci.nameEn} ({ci.unitPriceEGP.toLocaleString()} EGP)
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addItemFromCatalog}
                disabled={!catalogPickId}
                className="px-3 py-1.5 bg-[#102A43] text-white text-xs font-bold rounded cursor-pointer disabled:opacity-40"
              >
                {isAr ? '+ إدراج البند' : '+ Insert'}
              </button>
              <button
                type="button"
                onClick={addBlankRow}
                className="px-3 py-1.5 bg-[#00B4D8]/20 text-[#102A43] dark:text-[#00B4D8] text-xs font-bold rounded cursor-pointer"
              >
                {isAr ? '+ سطر بند جديد' : '+ Add Row'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {items.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2 rounded bg-[#F1F5F9] dark:bg-[#102A43] text-xs"
              >
                <input
                  type="text"
                  value={row.description}
                  onChange={(e) => updateRow(idx, { description: e.target.value })}
                  placeholder={isAr ? 'مثال: كاميرات مراقبة / سويتشات PoE' : 'Item description'}
                  className="sm:col-span-5 px-2.5 py-1.5 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
                <input
                  type="text"
                  value={row.unit || ''}
                  onChange={(e) => updateRow(idx, { unit: e.target.value })}
                  placeholder={isAr ? 'الوحدة' : 'Unit'}
                  className="sm:col-span-1 px-2 py-1.5 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={row.quantity}
                  onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) || 0 })}
                  placeholder={isAr ? 'الكمية' : 'Qty'}
                  className="sm:col-span-2 px-2 py-1.5 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={row.unitPriceEGP}
                  onChange={(e) => updateRow(idx, { unitPriceEGP: Number(e.target.value) || 0 })}
                  placeholder={isAr ? 'سعر القطعة' : 'Unit Price'}
                  className="sm:col-span-2 px-2 py-1.5 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech text-center"
                />
                <div className="sm:col-span-1 font-tech font-bold text-end tabular-nums">
                  {row.lineTotalEGP.toLocaleString()}
                </div>
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'أجهزة إضافية مجمعة (ج.م)' : 'Additional Hardware (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={invHardware}
              onChange={(e) => setInvHardware(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'تكلفة التركيب وتمديد الكابلات (ج.م)' : 'Installation & Cabling (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={invInstall}
              onChange={(e) => setInvInstall(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'تكلفة البرمجة / BMS / المنصة (ج.م)' : 'BMS / Software Setup (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={invSoftware}
              onChange={(e) => setInvSoftware(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'قيمة الخصم (ج.م)' : 'Discount (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={invDiscount}
              onChange={(e) => setInvDiscount(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'المبلغ المدفوع / الدفعة المقدمة (ج.م)' : 'Amount Paid (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={invPaid}
              onChange={(e) => setInvPaid(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div className="flex flex-col justify-end">
            <div className="px-3 py-2 rounded-lg bg-[#102A43] text-white text-xs flex items-center justify-between font-tech tabular-nums">
              <span>{isAr ? 'الإجمالي / المتبقي:' : 'Total / Due:'}</span>
              <span className="font-bold text-[#00B4D8]">
                {invoiceLiveTotals.total.toLocaleString()} /{' '}
                {invoiceLiveTotals.balance.toLocaleString()} EGP
              </span>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'ملاحظات وشروط الضمان والتنفيذ' : 'Warranty & Execution Notes'}
            </label>
            <textarea
              rows={2}
              value={invNotes}
              onChange={(e) => setInvNotes(e.target.value)}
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
            {editingInvId
              ? isAr
                ? 'حفظ تعديلات الفاتورة'
                : 'Update Invoice'
              : isAr
              ? 'إصدار وحفظ الفاتورة'
              : 'Issue & Save Invoice'}
          </span>
        </button>
      </form>

      <div className="space-y-2">
        {invoices.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl">
            {isAr ? 'لا توجد فواتير مسجلة بعد.' : 'No invoices created yet.'}
          </div>
        ) : (
          invoices.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm">
                  <span className="font-tech text-[#00B4D8] me-2">{inv.invoiceNumber}</span>
                  {inv.clientName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-300 tabular-nums">
                  {inv.projectTitle} ·{' '}
                  {inv.items?.length ? `${inv.items.length} ${isAr ? 'بنود · ' : 'lines · '}` : ''}
                  <span className="font-tech font-bold">
                    {isAr ? 'الإجمالي:' : 'Total:'} {inv.totalEGP.toLocaleString()} EGP
                  </span>{' '}
                  ·{' '}
                  <span className="font-tech">
                    {isAr ? 'المدفوع:' : 'Paid:'} {(inv.paidEGP ?? 0).toLocaleString()} EGP
                  </span>{' '}
                  · <span className="font-bold text-[#00B4D8]">{inv.paymentStatus}</span>
                  {inv.stockDeducted && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      {' '}
                      · {isAr ? 'تم سحب البنود من المخزون' : 'Stock Deducted'}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPreview(inv)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#00B4D8]" />
                  <span>{isAr ? 'عرض' : 'View'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(inv)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#00B4D8]" />
                  <span>{isAr ? 'تعديل' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onQuickPrint(inv)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#102A43] text-white cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#00B4D8]" />
                  <span>{isAr ? 'طباعة' : 'Print'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteInvoice(inv.id, calculatorItems)}
                  title={isAr ? 'حذف' : 'Delete'}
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
  );
};
