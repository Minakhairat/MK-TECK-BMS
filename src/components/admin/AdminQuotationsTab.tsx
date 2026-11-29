import React, { useState, useMemo } from 'react';
import { Eye, Pencil, Printer, Trash2, Plus, MessageCircle, FileCheck2 } from 'lucide-react';
import {
  CalculatorItem,
  DocumentLineItem,
  Language,
  MKCustomer,
  MKQuotation,
  QuotationStatus,
} from '../../types';
import { saveInvoice, saveQuotation, deleteQuotation } from '../../services/mkTeckService';
import { buildQuotationWhatsAppUrl } from '../../utils/whatsapp';

interface AdminQuotationsTabProps {
  lang: Language;
  quotations: MKQuotation[];
  customers: MKCustomer[];
  calculatorItems: CalculatorItem[];
  invoicesCount: number;
  onPreview: (quotation: MKQuotation) => void;
  onQuickPrint: (quotation: MKQuotation) => void;
  onConvertedToInvoice: () => void;
}

export const AdminQuotationsTab: React.FC<AdminQuotationsTabProps> = ({
  lang,
  quotations,
  customers,
  calculatorItems,
  invoicesCount,
  onPreview,
  onQuickPrint,
  onConvertedToInvoice,
}) => {
  const isAr = lang === 'ar';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [qtNumber, setQtNumber] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [items, setItems] = useState<DocumentLineItem[]>([
    { description: '', unit: 'قطعة', quantity: 1, unitPriceEGP: 0, lineTotalEGP: 0 },
  ]);
  const [catalogPickId, setCatalogPickId] = useState('');
  const [installationFee, setInstallationFee] = useState('0');
  const [softwareFee, setSoftwareFee] = useState('0');
  const [discountPct, setDiscountPct] = useState('0');
  const [status, setStatus] = useState<QuotationStatus>('draft');
  const [notes, setNotes] = useState('');

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, r) => s + r.lineTotalEGP, 0);
    const inst = Math.max(0, Number(installationFee) || 0);
    const sw = Math.max(0, Number(softwareFee) || 0);
    const pct = Math.min(100, Math.max(0, Number(discountPct) || 0));
    const discountEGP = Math.round(((subtotal + inst + sw) * pct) / 100);
    const netTotal = Math.max(0, subtotal + inst + sw - discountEGP);
    return { subtotal, inst, sw, pct, discountEGP, netTotal };
  }, [items, installationFee, softwareFee, discountPct]);

  const resetForm = () => {
    setEditingId(null);
    setQtNumber('');
    setIssueDate(new Date().toISOString().slice(0, 10));
    setValidUntil('');
    setCustomerId('');
    setClientName('');
    setClientPhone('');
    setClientEmail('');
    setProjectTitle('');
    setItems([{ description: '', unit: 'قطعة', quantity: 1, unitPriceEGP: 0, lineTotalEGP: 0 }]);
    setCatalogPickId('');
    setInstallationFee('0');
    setSoftwareFee('0');
    setDiscountPct('0');
    setStatus('draft');
    setNotes('');
  };

  const handleSelectCustomer = (cid: string) => {
    setCustomerId(cid);
    const cust = customers.find((c) => c.id === cid);
    if (cust) {
      setClientName(cust.name);
      setClientPhone(cust.phone);
      setClientEmail(cust.email || '');
      if (!projectTitle && cust.companyOrBuilding) {
        setProjectTitle(cust.companyOrBuilding);
      }
    }
  };

  const handleEdit = (q: MKQuotation) => {
    setEditingId(q.id);
    setQtNumber(q.quotationNumber);
    setIssueDate(q.issueDate);
    setValidUntil(q.validUntil || '');
    setCustomerId(q.customerId || '');
    setClientName(q.clientName);
    setClientPhone(q.clientPhone || '');
    setClientEmail(q.clientEmail || '');
    setProjectTitle(q.projectTitle);
    setItems(
      q.items && q.items.length > 0
        ? q.items
        : [{ description: '', unit: 'قطعة', quantity: 1, unitPriceEGP: 0, lineTotalEGP: 0 }]
    );
    setInstallationFee(String(q.installationFeeEGP ?? 0));
    setSoftwareFee(String(q.softwareFeeEGP ?? 0));
    setDiscountPct(String(q.discountPercent ?? 0));
    setStatus(q.status);
    setNotes(q.notes || '');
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
    if (!clientName.trim() || !projectTitle.trim()) return;
    const validItems = items.filter((r) => r.description.trim());
    const existing = editingId ? quotations.find((q) => q.id === editingId) : null;

    await saveQuotation({
      id: editingId || `qt_${Date.now()}`,
      quotationNumber:
        qtNumber.trim() ||
        `QT-${new Date().getFullYear()}-${String(quotations.length + 1).padStart(3, '0')}`,
      issueDate: issueDate || new Date().toISOString().slice(0, 10),
      validUntil: validUntil || undefined,
      customerId: customerId || undefined,
      clientName,
      clientPhone: clientPhone || undefined,
      clientEmail: clientEmail || undefined,
      projectTitle,
      items: validItems,
      subtotalEGP: totals.subtotal,
      installationFeeEGP: totals.inst,
      softwareFeeEGP: totals.sw,
      discountPercent: totals.pct,
      discountEGP: totals.discountEGP,
      totalEGP: totals.netTotal,
      status,
      notes: notes || undefined,
      createdAt: existing?.createdAt,
    });
    resetForm();
  };

  const handleConvertToInvoice = async (q: MKQuotation) => {
    await saveInvoice(
      {
        id: `inv_${Date.now()}`,
        invoiceNumber: `MK-${new Date().getFullYear()}-${String(invoicesCount + 1).padStart(3, '0')}`,
        issueDate: new Date().toISOString().slice(0, 10),
        customerId: q.customerId,
        clientName: q.clientName,
        clientPhone: q.clientPhone,
        clientEmail: q.clientEmail,
        projectTitle: q.projectTitle,
        items: q.items,
        subtotalEGP: q.subtotalEGP,
        hardwareTotalEGP: 0,
        installationTotalEGP: q.installationFeeEGP || 0,
        softwareTotalEGP: q.softwareFeeEGP || 0,
        discountEGP: q.discountEGP || 0,
        totalEGP: q.totalEGP,
        paidEGP: 0,
        balanceDueEGP: q.totalEGP,
        paymentStatus: 'unpaid',
        notes: q.notes,
      },
      calculatorItems
    );
    await saveQuotation({ ...q, status: 'converted' });
    onConvertedToInvoice();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold">
          {isAr ? 'المقايسات وعروض الأسعار (مخصصة للواتساب والطباعة)' : 'BOQ Quotations (WhatsApp & Print)'}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {isAr
            ? 'أنشئ مقايسة تفصيلية ببنودها وأسعارها وأرسلها للعميل عبر الواتساب أو اطبعها أو حوّلها لفاتورة.'
            : 'Create itemized quotations, share directly via WhatsApp, print A4, or convert to an invoice.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-4"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold">
            {editingId
              ? isAr
                ? 'تعديل المقايسة'
                : 'Edit Quotation'
              : isAr
              ? 'إنشاء مقايسة جديدة'
              : 'New BOQ Quotation'}
          </span>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-500 hover:underline cursor-pointer"
            >
              {isAr ? 'إلغاء التعديل' : 'Cancel'}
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
              {isAr ? 'رقم المقايسة (تلقائي لو فارغ)' : 'Quotation Ref'}
            </label>
            <input
              type="text"
              value={qtNumber}
              onChange={(e) => setQtNumber(e.target.value)}
              placeholder={`QT-${new Date().getFullYear()}-001`}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'الحالة' : 'Status'}
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as QuotationStatus)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            >
              <option value="draft">{isAr ? 'مسودة' : 'Draft'}</option>
              <option value="sent">{isAr ? 'مرسلة للعميل' : 'Sent'}</option>
              <option value="approved">{isAr ? 'معتمدة' : 'Approved'}</option>
              <option value="rejected">{isAr ? 'مرفوضة' : 'Rejected'}</option>
              <option value="converted">{isAr ? 'محولة لفاتورة' : 'Converted'}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'اسم العميل *' : 'Client Name *'}
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'واتساب / هاتف العميل' : 'Client WhatsApp / Phone'}
            </label>
            <input
              type="text"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="01xxxxxxxxx"
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'عنوان المقايسة / المشروع *' : 'Project Scope *'}
            </label>
            <input
              type="text"
              required
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'تاريخ الإصدار' : 'Issue Date'}
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'سارية حتى تاريخ' : 'Valid Until'}
            </label>
            <input
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'إيميل العميل (للبوابة)' : 'Client Email'}
            </label>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
        </div>

        {/* Itemized Lines Builder */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#00B4D8]">
              {isAr ? 'بنود المقايسة التفصيلية' : 'Quotation Line Items'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={catalogPickId}
                onChange={(e) => setCatalogPickId(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
              >
                <option value="">
                  {isAr ? '-- استيراد بند من المنتجات --' : '-- Pick from catalog --'}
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
                {isAr ? '+ بند جديد' : '+ Add Line'}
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
                  placeholder={isAr ? 'مثال: كاميرا IP 4MP شاملة العدسة' : 'Item description'}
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
                  placeholder={isAr ? 'العدد' : 'Qty'}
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

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'تكلفة التركيب والكابلات (ج.م)' : 'Installation Fee (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={installationFee}
              onChange={(e) => setInstallationFee(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'البرمجة / BMS / المنصة (ج.م)' : 'BMS / Software Fee (EGP)'}
            </label>
            <input
              type="number"
              min={0}
              value={softwareFee}
              onChange={(e) => setSoftwareFee(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'نسبة الخصم (%)' : 'Discount (%)'}
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={discountPct}
              onChange={(e) => setDiscountPct(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#102A43] text-white text-xs flex items-center justify-between font-tech tabular-nums">
            <span>{isAr ? 'صافي المقايسة:' : 'Net Total:'}</span>
            <strong className="text-[#00B4D8]">{totals.netTotal.toLocaleString()} EGP</strong>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'ملاحظات وشروط عرض السعر' : 'Quotation Notes & Terms'}
            </label>
            <textarea
              rows={2}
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
                ? 'حفظ تعديل المقايسة'
                : 'Update Quotation'
              : isAr
              ? 'حفظ المقايسة'
              : 'Save Quotation'}
          </span>
        </button>
      </form>

      <div className="space-y-2">
        {quotations.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl">
            {isAr ? 'لا توجد مقايسات مسجلة بعد.' : 'No quotations created yet.'}
          </div>
        ) : (
          quotations.map((q) => (
            <div
              key={q.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm">
                  <span className="font-tech text-[#00B4D8] me-2">{q.quotationNumber}</span>
                  {q.clientName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-300 tabular-nums">
                  {q.projectTitle} · {q.items?.length || 0} {isAr ? 'بنود' : 'items'} ·{' '}
                  <span className="font-tech font-bold">{q.totalEGP.toLocaleString()} EGP</span> ·{' '}
                  <span className="font-bold text-[#00B4D8]">{q.status}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={buildQuotationWhatsAppUrl(q, isAr)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#00B4D8] text-[#102A43] hover:opacity-90"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onPreview(q)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#00B4D8]" />
                  <span>{isAr ? 'عرض' : 'View'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(q)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#00B4D8]" />
                  <span>{isAr ? 'تعديل' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onQuickPrint(q)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#102A43] text-white cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#00B4D8]" />
                  <span>{isAr ? 'طباعة' : 'Print'}</span>
                </button>
                {q.status !== 'converted' && (
                  <button
                    type="button"
                    onClick={() => handleConvertToInvoice(q)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-white dark:bg-[#0B1D2E] border border-[#00B4D8] text-[#00B4D8] cursor-pointer"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تحويل لفاتورة' : 'To Invoice'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteQuotation(q.id)}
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
