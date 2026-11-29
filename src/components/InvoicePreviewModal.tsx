import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, MessageCircle, Copy, Check } from 'lucide-react';
import { Language, MKInvoice, MKQuotation } from '../types';
import { MK_CONTACT } from '../data/mkContent';
import { buildQuotationWhatsAppText, buildQuotationWhatsAppUrl } from '../utils/whatsapp';

interface InvoicePreviewModalProps {
  invoice?: MKInvoice | null;
  quotation?: MKQuotation | null;
  lang: Language;
  onClose: () => void;
}

export const InvoicePreviewModal: React.FC<InvoicePreviewModalProps> = ({
  invoice,
  quotation,
  lang,
  onClose,
}) => {
  const [copiedWa, setCopiedWa] = useState(false);

  if ((!invoice && !quotation) || typeof document === 'undefined') return null;

  const isAr = lang === 'ar';
  const isQuotation = Boolean(quotation && !invoice);
  const docNumber = invoice ? invoice.invoiceNumber : quotation!.quotationNumber;
  const issueDate = invoice ? invoice.issueDate : quotation!.issueDate;
  const validUntil = quotation?.validUntil;
  const clientName = invoice ? invoice.clientName : quotation!.clientName;
  const clientPhone = invoice ? invoice.clientPhone : quotation!.clientPhone;
  const clientEmail = invoice ? invoice.clientEmail : quotation!.clientEmail;
  const projectTitle = invoice ? invoice.projectTitle : quotation!.projectTitle;
  const lineItems = invoice ? invoice.items || [] : quotation!.items || [];
  const totalEGP = invoice ? invoice.totalEGP : quotation!.totalEGP;
  const notes = invoice ? invoice.notes : quotation!.notes;

  const hw = invoice?.hardwareTotalEGP || 0;
  const inst = invoice ? invoice.installationTotalEGP || 0 : quotation?.installationFeeEGP || 0;
  const sw = invoice ? invoice.softwareTotalEGP || 0 : quotation?.softwareFeeEGP || 0;
  const disc = invoice ? invoice.discountEGP || 0 : quotation?.discountEGP || 0;
  const paid = invoice?.paidEGP || 0;
  const balance = invoice
    ? invoice.balanceDueEGP !== undefined
      ? invoice.balanceDueEGP
      : Math.max(0, invoice.totalEGP - paid)
    : 0;

  const handlePrint = () => {
    document.body.classList.add('mk-printing-modal');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('mk-printing-modal');
    }, 300);
  };

  const handleCopyWhatsApp = async () => {
    if (!quotation) return;
    try {
      await navigator.clipboard.writeText(buildQuotationWhatsAppText(quotation, isAr));
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      // clipboard blocked fallback ignored
    }
  };

  const statusLabel = invoice
    ? invoice.paymentStatus === 'paid'
      ? isAr
        ? 'مدفوعة بالكامل'
        : 'Paid in Full'
      : invoice.paymentStatus === 'partial'
      ? isAr
        ? 'مدفوعة جزئياً'
        : 'Partially Paid'
      : isAr
      ? 'غير مسددة'
      : 'Unpaid'
    : quotation?.status === 'approved'
    ? isAr
      ? 'معتمدة من العميل'
      : 'Approved'
    : quotation?.status === 'sent'
    ? isAr
      ? 'تم إرسالها للعميل'
      : 'Sent'
    : quotation?.status === 'converted'
    ? isAr
      ? 'تم تحويلها لفاتورة'
      : 'Converted to Invoice'
    : quotation?.status === 'rejected'
    ? isAr
      ? 'مرفوضة'
      : 'Rejected'
    : isAr
    ? 'مسودة مقايسة'
    : 'Draft Quotation';

  return createPortal(
    <div className="mk-print-modal fixed inset-0 z-[60] bg-[#102A43]/80 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="mk-print-card w-full max-w-4xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] bg-white text-[#102A43] sm:border border-slate-300 sm:rounded-xl shadow-xl flex flex-col overflow-hidden">
        {/* Screen-only Action Toolbar */}
        <div className="print:hidden px-3 sm:px-6 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:py-3.5 bg-[#F1F5F9] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0 safe-x">
          <div className="text-xs font-bold text-[#102A43] min-w-0 truncate">
            {isQuotation
              ? isAr
                ? 'معاينة المقايسة / عرض السعر'
                : 'Quotation / BOQ Preview'
              : isAr
              ? 'معاينة الفاتورة التفصيلية'
              : 'Detailed Invoice Preview'}{' '}
            · <span className="font-tech text-[#00B4D8]">{docNumber}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {quotation && (
              <>
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-2 bg-white border border-slate-300 text-[#102A43] text-[11px] sm:text-xs font-bold rounded-lg hover:border-[#00B4D8] cursor-pointer whitespace-nowrap min-h-[40px]"
                >
                  {copiedWa ? (
                    <Check className="w-4 h-4 text-[#00B4D8]" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#00B4D8]" />
                  )}
                  <span>
                    {copiedWa
                      ? isAr
                        ? 'تم النسخ'
                        : 'Copied'
                      : isAr
                      ? 'نسخ'
                      : 'Copy'}
                  </span>
                </button>
                <a
                  href={buildQuotationWhatsAppUrl(quotation, isAr)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-2 bg-[#00B4D8] text-[#102A43] text-[11px] sm:text-xs font-bold rounded-lg hover:opacity-90 whitespace-nowrap min-h-[40px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
                </a>
              </>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 bg-[#102A43] text-white text-[11px] sm:text-xs font-bold rounded-lg hover:opacity-90 cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Printer className="w-4 h-4 text-[#00B4D8]" />
              <span>{isAr ? 'طباعة / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 text-slate-500 hover:text-[#102A43] cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-8 space-y-5 sm:space-y-6 text-xs sm:text-sm safe-bottom safe-x"
          dir={isAr ? 'rtl' : 'ltr'}
        >
          {/* Header */}
          <div className="flex flex-wrap justify-between items-start gap-4 border-b-2 border-[#102A43] pb-4 sm:pb-5">
            <div className="min-w-0">
              <div className="font-latin text-xl sm:text-2xl font-extrabold text-[#102A43]">MK-Teck</div>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-1">
                {isAr
                  ? 'أنظمة التيار الخفيف · إدارة المباني BMS · الحلول التكنولوجية المتكاملة'
                  : 'Low-Current Systems · Building Management Systems (BMS) · Smart Tech'}
              </p>
              <div className="text-[11px] sm:text-xs text-slate-600 mt-2 font-tech break-all" dir="ltr">
                {MK_CONTACT.phoneDisplay} · {MK_CONTACT.email}
              </div>
            </div>

            <div className="text-start sm:text-end space-y-1">
              <div className="text-[11px] sm:text-xs font-bold text-slate-500">
                {isQuotation
                  ? isAr
                    ? 'مقايسة هندسية / عرض سعر'
                    : 'ENGINEERING QUOTATION / BOQ'
                  : isAr
                  ? 'فاتورة ضريبية / مستخلص أعمال'
                  : 'TAX / ENGINEERING INVOICE'}
              </div>
              <div className="font-tech text-base sm:text-lg font-extrabold text-[#102A43]">{docNumber}</div>
              <div className="text-[11px] sm:text-xs text-slate-600 font-tech">
                {isAr ? 'تاريخ الإصدار:' : 'Issue Date:'} {issueDate}
              </div>
              {validUntil && (
                <div className="text-[11px] sm:text-xs text-slate-600 font-tech">
                  {isAr ? 'العرض ساري حتى:' : 'Valid Until:'} {validUntil}
                </div>
              )}
              <div className="text-xs font-bold text-[#00B4D8]">{statusLabel}</div>
            </div>
          </div>

          {/* Client & Project Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 bg-[#F1F5F9] p-3.5 sm:p-4 rounded-lg border border-slate-200">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-500 mb-1">
                {isAr ? 'بيانات العميل' : 'Billed To'}
              </div>
              <div className="font-bold text-sm sm:text-base break-words">{clientName}</div>
              {clientPhone && (
                <div className="text-xs font-tech text-slate-700" dir="ltr">
                  {clientPhone}
                </div>
              )}
              {clientEmail && (
                <div className="text-xs font-tech text-slate-600 break-all">{clientEmail}</div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-500 mb-1">
                {isAr ? 'نطاق العمل / المشروع' : 'Project / Scope'}
              </div>
              <div className="font-bold text-xs sm:text-sm break-words">{projectTitle}</div>
            </div>
          </div>

          {/* Mobile Pricing Table (< 640px screen only) — 100% fits within viewport width */}
          <div className="sm:hidden print:hidden border border-slate-300 rounded-lg overflow-hidden">
            <table className="w-full table-fixed text-[11px]">
              <thead className="bg-[#102A43] text-white">
                <tr>
                  <th className="py-2.5 px-2 text-start w-[48%]">
                    {isAr ? 'البند' : 'Item'}
                  </th>
                  <th className="py-2.5 px-1.5 text-center w-[25%]">
                    {isAr ? 'الكمية × السعر' : 'Qty × Price'}
                  </th>
                  <th className="py-2.5 px-2 text-end w-[27%]">
                    {isAr ? 'الإجمالي' : 'Total'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {lineItems.length > 0 ? (
                  lineItems.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-2 align-top break-words">
                        <div className="font-semibold text-[#102A43] leading-snug">
                          <span className="font-tech text-slate-400 me-1">{idx + 1}.</span>
                          {item.description}
                        </div>
                        {item.unit && (
                          <div className="text-[10px] text-slate-500 mt-0.5">{item.unit}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-1.5 text-center align-top font-tech text-slate-700">
                        <div>{item.quantity} ×</div>
                        <div>{item.unitPriceEGP.toLocaleString()}</div>
                      </td>
                      <td className="py-2.5 px-2 text-end align-top font-tech font-bold text-[#102A43] whitespace-nowrap">
                        {item.lineTotalEGP.toLocaleString()}
                        <span className="block text-[9px] font-normal text-slate-500">EGP</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-2.5 px-2" colSpan={2}>
                      {isAr
                        ? 'توريد الأجهزة والمعدات والملحقات'
                        : 'Hardware, Devices & Equipment Supply'}
                    </td>
                    <td className="py-2.5 px-2 text-end font-tech font-semibold whitespace-nowrap">
                      {hw.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {lineItems.length > 0 && hw > 0 && (
                  <tr>
                    <td className="py-2 px-2" colSpan={2}>
                      {isAr ? 'أجهزة إضافية مجمعة' : 'Additional Hardware'}
                    </td>
                    <td className="py-2 px-2 text-end font-tech font-semibold whitespace-nowrap">
                      {hw.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {inst > 0 && (
                  <tr>
                    <td className="py-2 px-2" colSpan={2}>
                      {isAr
                        ? 'أعمال التركيب وتمديد الكابلات'
                        : 'Installation & Cabling'}
                    </td>
                    <td className="py-2 px-2 text-end font-tech font-semibold whitespace-nowrap">
                      {inst.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {sw > 0 && (
                  <tr>
                    <td className="py-2 px-2" colSpan={2}>
                      {isAr
                        ? 'البرمجة / أنظمة BMS / المنصة'
                        : 'BMS / Software Setup'}
                    </td>
                    <td className="py-2 px-2 text-end font-tech font-semibold whitespace-nowrap">
                      {sw.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {disc > 0 && (
                  <tr>
                    <td className="py-2 px-2 text-slate-600" colSpan={2}>
                      {isAr ? 'خصم معتمد' : 'Approved Discount'}
                      {quotation?.discountPercent ? ` (${quotation.discountPercent}%)` : ''}
                    </td>
                    <td className="py-2 px-2 text-end font-tech font-semibold text-red-600 whitespace-nowrap">
                      -{disc.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                <tr className="bg-[#F1F5F9] font-extrabold text-xs">
                  <td className="py-2.5 px-2" colSpan={2}>
                    {isAr ? 'الإجمالي النهائي' : 'Net Total'}
                  </td>
                  <td className="py-2.5 px-2 text-end font-tech text-[#102A43] whitespace-nowrap">
                    {totalEGP.toLocaleString()} EGP
                  </td>
                </tr>

                {invoice && (
                  <>
                    <tr>
                      <td className="py-2 px-2 text-slate-600" colSpan={2}>
                        {isAr ? 'المبلغ المدفوع' : 'Amount Paid'}
                      </td>
                      <td className="py-2 px-2 text-end font-tech font-semibold whitespace-nowrap">
                        {paid.toLocaleString()} EGP
                      </td>
                    </tr>
                    <tr className="font-bold">
                      <td className="py-2 px-2" colSpan={2}>
                        {isAr ? 'المتبقي المستحق' : 'Balance Due'}
                      </td>
                      <td className="py-2 px-2 text-end font-tech text-[#00B4D8] whitespace-nowrap">
                        {balance.toLocaleString()} EGP
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Desktop & Print Itemized BOM Breakdown Table */}
          <div className="hidden sm:block print:block border border-slate-300 rounded-lg overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-[#102A43] text-white">
                <tr>
                  <th className="p-3 text-start w-10">#</th>
                  <th className="p-3 text-start">{isAr ? 'البند والمواصفات' : 'Item Description'}</th>
                  <th className="p-3 text-center">{isAr ? 'الوحدة' : 'Unit'}</th>
                  <th className="p-3 text-center">{isAr ? 'الكمية' : 'Qty'}</th>
                  <th className="p-3 text-end">{isAr ? 'سعر القطعة' : 'Unit Price'}</th>
                  <th className="p-3 text-end">{isAr ? 'الإجمالي' : 'Total (EGP)'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {lineItems.length > 0 ? (
                  lineItems.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-3 font-tech text-slate-500">{idx + 1}</td>
                      <td className="p-3 font-semibold">{item.description}</td>
                      <td className="p-3 text-center text-slate-600">{item.unit || '—'}</td>
                      <td className="p-3 text-center font-tech font-bold">{item.quantity}</td>
                      <td className="p-3 text-end font-tech">
                        {item.unitPriceEGP.toLocaleString()} EGP
                      </td>
                      <td className="p-3 text-end font-tech font-bold">
                        {item.lineTotalEGP.toLocaleString()} EGP
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="p-3 font-tech text-slate-500">1</td>
                    <td className="p-3" colSpan={4}>
                      {isAr
                        ? 'توريد الأجهزة والمعدات والملحقات'
                        : 'Hardware, Devices & Equipment Supply'}
                    </td>
                    <td className="p-3 text-end font-tech font-semibold">
                      {hw.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {lineItems.length > 0 && hw > 0 && (
                  <tr>
                    <td className="p-3" colSpan={5}>
                      {isAr ? 'أجهزة إضافية مجمعة' : 'Additional Hardware'}
                    </td>
                    <td className="p-3 text-end font-tech font-semibold">
                      {hw.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {inst > 0 && (
                  <tr>
                    <td className="p-3" colSpan={5}>
                      {isAr
                        ? 'أعمال التركيب والتأسيس وتمديد الكابلات'
                        : 'Installation, Cabling & Mounting Works'}
                    </td>
                    <td className="p-3 text-end font-tech font-semibold">
                      {inst.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {sw > 0 && (
                  <tr>
                    <td className="p-3" colSpan={5}>
                      {isAr
                        ? 'البرمجة والتشغيل / أنظمة BMS / المنصة البرمجية'
                        : 'Commissioning, BMS Automation / Software Setup'}
                    </td>
                    <td className="p-3 text-end font-tech font-semibold">
                      {sw.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                {disc > 0 && (
                  <tr>
                    <td className="p-3 text-slate-600" colSpan={5}>
                      {isAr ? 'خصم معتمد' : 'Approved Discount'}
                      {quotation?.discountPercent ? ` (${quotation.discountPercent}%)` : ''}
                    </td>
                    <td className="p-3 text-end font-tech font-semibold text-red-600">
                      -{disc.toLocaleString()} EGP
                    </td>
                  </tr>
                )}

                <tr className="bg-[#F1F5F9] font-extrabold text-sm">
                  <td className="p-3" colSpan={5}>
                    {isAr ? 'الإجمالي النهائي' : 'Net Total'}
                  </td>
                  <td className="p-3 text-end font-tech text-[#102A43]">
                    {totalEGP.toLocaleString()} EGP
                  </td>
                </tr>

                {invoice && (
                  <>
                    <tr>
                      <td className="p-3 text-slate-600" colSpan={5}>
                        {isAr ? 'المبلغ المدفوع' : 'Amount Paid'}
                      </td>
                      <td className="p-3 text-end font-tech font-semibold">
                        {paid.toLocaleString()} EGP
                      </td>
                    </tr>
                    <tr className="font-bold">
                      <td className="p-3" colSpan={5}>
                        {isAr ? 'المتبقي المستحق' : 'Balance Due'}
                      </td>
                      <td className="p-3 text-end font-tech text-[#00B4D8]">
                        {balance.toLocaleString()} EGP
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {notes && (
            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F1F5F9] border border-slate-200 text-xs leading-relaxed">
              <div className="font-bold mb-1">
                {isQuotation
                  ? isAr
                    ? 'شروط التنفيذ وصلاحية العرض:'
                    : 'Quotation Terms & Validity:'
                  : isAr
                  ? 'ملاحظات وشروط الضمان والتنفيذ:'
                  : 'Notes & Warranty Terms:'}
              </div>
              <p className="text-slate-700 whitespace-pre-line break-words">{notes}</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap justify-between gap-2">
            <span>MK-Teck Engineering Platforms</span>
            <span className="font-tech break-all" dir="ltr">
              Tel / WhatsApp: {MK_CONTACT.phoneDisplay} · {MK_CONTACT.email}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
