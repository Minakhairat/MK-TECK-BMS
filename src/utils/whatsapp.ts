import { MKQuotation } from '../types';
import { MK_CONTACT } from '../data/mkContent';

export function formatWhatsAppPhone(phone?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return null;
  if (digits.startsWith('01') && digits.length === 11) {
    return `20${digits.slice(1)}`;
  }
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits;
}

export function buildQuotationWhatsAppText(q: MKQuotation, isAr: boolean): string {
  const lines: string[] = [];
  if (isAr) {
    lines.push(`*عرض سعر / مقايسة هندسية — MK-Teck*`);
    lines.push(`رقم المقايسة: ${q.quotationNumber}`);
    lines.push(`التاريخ: ${q.issueDate}${q.validUntil ? ` | سارية حتى: ${q.validUntil}` : ''}`);
    lines.push(`السادة / ${q.clientName}`);
    lines.push(`المشروع: ${q.projectTitle}`);
    lines.push(`----------------------------`);
    lines.push(`*تفاصيل البنود (BOM):*`);
    (q.items || []).forEach((item, idx) => {
      lines.push(
        `${idx + 1}. ${item.description} — (${item.quantity} ${item.unit || 'وحدة'} × ${item.unitPriceEGP.toLocaleString()} ج.م) = *${item.lineTotalEGP.toLocaleString()} ج.م*`
      );
    });
    if ((q.installationFeeEGP || 0) > 0) {
      lines.push(`• أعمال التركيب والتمديدات: ${(q.installationFeeEGP || 0).toLocaleString()} ج.م`);
    }
    if ((q.softwareFeeEGP || 0) > 0) {
      lines.push(`• البرمجة / BMS / المنصة: ${(q.softwareFeeEGP || 0).toLocaleString()} ج.م`);
    }
    lines.push(`----------------------------`);
    if ((q.discountEGP || 0) > 0) {
      lines.push(`الخصم: -${(q.discountEGP || 0).toLocaleString()} ج.م`);
    }
    lines.push(`*الإجمالي النهائي: ${q.totalEGP.toLocaleString()} ج.م*`);
    if (q.notes) {
      lines.push(`ملاحظات: ${q.notes}`);
    }
    lines.push(`للتواصل: ${MK_CONTACT.phoneDisplay} | ${MK_CONTACT.email}`);
  } else {
    lines.push(`*MK-Teck Engineering Quotation / BOQ*`);
    lines.push(`Ref: ${q.quotationNumber}`);
    lines.push(`Date: ${q.issueDate}${q.validUntil ? ` | Valid Until: ${q.validUntil}` : ''}`);
    lines.push(`Client: ${q.clientName}`);
    lines.push(`Scope: ${q.projectTitle}`);
    lines.push(`----------------------------`);
    (q.items || []).forEach((item, idx) => {
      lines.push(
        `${idx + 1}. ${item.description} — (${item.quantity} ${item.unit || 'unit'} × ${item.unitPriceEGP.toLocaleString()} EGP) = *${item.lineTotalEGP.toLocaleString()} EGP*`
      );
    });
    if ((q.installationFeeEGP || 0) > 0) {
      lines.push(`• Installation & Cabling: ${(q.installationFeeEGP || 0).toLocaleString()} EGP`);
    }
    if ((q.softwareFeeEGP || 0) > 0) {
      lines.push(`• Commissioning / BMS / Software: ${(q.softwareFeeEGP || 0).toLocaleString()} EGP`);
    }
    if ((q.discountEGP || 0) > 0) {
      lines.push(`Discount: -${(q.discountEGP || 0).toLocaleString()} EGP`);
    }
    lines.push(`*Net Total: ${q.totalEGP.toLocaleString()} EGP*`);
    if (q.notes) {
      lines.push(`Notes: ${q.notes}`);
    }
    lines.push(`Contact: ${MK_CONTACT.phoneDisplay} | ${MK_CONTACT.email}`);
  }
  return lines.join('\n');
}

export function buildQuotationWhatsAppUrl(q: MKQuotation, isAr: boolean): string {
  const target = formatWhatsAppPhone(q.clientPhone);
  const text = encodeURIComponent(buildQuotationWhatsAppText(q, isAr));
  return target ? `https://wa.me/${target}?text=${text}` : `https://wa.me/?text=${text}`;
}
