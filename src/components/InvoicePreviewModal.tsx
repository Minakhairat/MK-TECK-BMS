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
    <div className="mk-print-modal fixed inset-0 z-[60] bg-[#102A43]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="mk-print-card w-full max-w-4xl bg-white text-[#102A43] border border-slate-300 rounded-xl shadow-xl overflow-hidden my-auto">
        {/* Screen-only Action Toolbar */}
        <div className="print:hidden px-6 py-3.5 bg-[#F1F5F9] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold text-[#102A43]">
            {isQuotation
              ? isAr
                ? 'معاينة المقايسة / عرض السعر'
                : 'Quotation / BOQ Preview'
              : isAr
              ? 'معاينة الفاتورة التفصيلية'
              : 'Detailed Invoice Preview'}{' '}
            · <span className="font-tech text-[#00B4D8]">{docNumber}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {quotation && (
              <>
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 text-[#102A43] text-xs font-bold rounded-lg hover:border-[#00B4D8] cursor-pointer"
                >
                  {copiedWa ? (
                    <Check className="w-4 h-4 text-[#00B4D8]" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#00B4D8]" />
                  )}
                  <span>
                    {copiedWa
                      ? isAr
                        ? 'تم نسخ النص'
                        : 'Copied'
                      : isAr
                      ? 'نسخ للواتساب'
                      : 'Copy Text'}
                  </span>
                </button>
                <a
                  href={buildQuotationWhatsAppUrl(quotation, isAr)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#00B4D8] text-[#102A43] text-xs font-bold rounded-lg hover:opacity-90"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{isAr ? 'إرسال واتساب' : 'Send WhatsApp'}</span>
                </a>
              </>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#102A43] text-white text-xs font-bold rounded-lg hover:opacity-90 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#00B4D8]" />
              <span>{isAr ? 'طباعة / حفظ PDF' : 'Print / Save PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 text-slate-500 hover:text-[#102A43] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-8 space-y-6 text-sm" dir={isAr ? 'rtl' : 'ltr'}>
          {/* Header */}
          <div className="flex flex-wrap justify-between items-start gap-4 border-b-2 border-[#102A43] pb-5">
            <div>
              <div className="font-latin text-2xl font-extrabold text-[#102A43]">MK-Teck</div>
              <p className="text-xs text-slate-600 mt-1">
                {isAr
                  ? 'أنظمة التيار الخفيف · إدارة المباني BMS · الحلول التكنولوجية المتكاملة'
                  : 'Low-Current Systems · Building Management Systems (BMS) · Smart Tech'}
              </p>
              <div className="text-xs text-slate-600 mt-2 font-tech" dir="ltr">
                {MK_CONTACT.phoneDisplay} · {MK_CONTACT.email}
              </div>
            </div>

            <div className="text-start sm:text-end space-y-1">
              <div className="text-xs font-bold text-slate-500">
                {isQuotation
                  ? isAr
                    ? 'مقايسة هندسية / عرض سعر'
                    : 'ENGINEERING QUOTATION / BOQ'
                  : isAr
                  ? 'فاتورة ضريبية / مستخلص أعمال'
                  : 'TAX / ENGINEERING INVOICE'}
              </div>
              <div className="font-tech text-lg font-extrabold text-[#102A43]">{docNumber}</div>
              <div className="text-xs text-slate-600 font-tech">
                {isAr ? 'تاريخ الإصدار:' : 'Issue Date:'} {issueDate}
              </div>
              {validUntil && (
                <div className="text-xs text-slate-600 font-tech">
                  {isAr ? 'العرض ساري حتى:' : 'Valid Until:'} {validUntil}
                </div>
              )}
              <div className="text-xs font-bold text-[#00B4D8]">{statusLabel}</div>
            </div>
          </div>

          {/* Client & Project Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F1F5F9] p-4 rounded-lg border border-slate-200">
            <div>
              <div className="text-[11px] font-bold text-slate-500 mb-1">
                {isAr ? 'بيانات العميل' : 'Billed To'}
              </div>
              <div className="font-bold text-base">{clientName}</div>
              {clientPhone && (
                <div className="text-xs font-tech text-slate-700" dir="ltr">
                  {clientPhone}
                </div>
              )}
              {clientEmail && <div className="text-xs font-tech text-slate-600">{clientEmail}</div>}
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-500 mb-1">
                {isAr ? 'نطاق العمل / المشروع' : 'Project / Scope'}
              </div>
              <div className="font-bold text-sm">{projectTitle}</div>
            </div>
          </div>

          {/* Itemized BOM Breakdown Table */}
          <div className="border border-slate-300 rounded-lg overflow-hidden">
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
            <div className="p-4 rounded-lg bg-[#F1F5F9] border border-slate-200 text-xs leading-relaxed">
              <div className="font-bold mb-1">
                {isQuotation
                  ? isAr
                    ? 'شروط التنفيذ وصلاحية العرض:'
                    : 'Quotation Terms & Validity:'
                  : isAr
                  ? 'ملاحظات وشروط الضمان والتنفيذ:'
                  : 'Notes & Warranty Terms:'}
              </div>
              <p className="text-slate-700 whitespace-pre-line">{notes}</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap justify-between gap-2">
            <span>MK-Teck Engineering Platforms</span>
            <span className="font-tech" dir="ltr">
              Tel / WhatsApp: {MK_CONTACT.phoneDisplay} · {MK_CONTACT.email}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
