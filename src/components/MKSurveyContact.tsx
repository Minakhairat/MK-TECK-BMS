import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, CheckCircle2, Send, MessageCircle, Instagram, Facebook } from 'lucide-react';
import { BuildingType, Language, SystemCategory } from '../types';
import { MK_CONTACT } from '../data/mkContent';
import { submitSurveyRequest } from '../services/mkTeckService';

interface MKSurveyContactProps {
  lang: Language;
  prefilledSystem?: SystemCategory;
  prefilledUnits?: number;
  prefilledTotalEGP?: number;
  prefilledNotes?: string;
}

export const MKSurveyContact: React.FC<MKSurveyContactProps> = ({
  lang,
  prefilledSystem,
  prefilledUnits,
  prefilledTotalEGP,
  prefilledNotes,
}) => {
  const isAr = lang === 'ar';

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [buildingType, setBuildingType] = useState<BuildingType>('residential_tower');
  const [systemCategory, setSystemCategory] = useState<SystemCategory>(prefilledSystem || 'bms');
  const [siteLocation, setSiteLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState(prefilledNotes || '');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledSystem) setSystemCategory(prefilledSystem);
  }, [prefilledSystem]);

  useEffect(() => {
    if (prefilledNotes) setNotes(prefilledNotes);
  }, [prefilledNotes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (
      clientName.trim().length < 2 ||
      clientPhone.trim().length < 8 ||
      siteLocation.trim().length < 3
    ) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال الاسم ورقم الهاتف الصحيح وعنوان الموقع.'
          : 'Please enter a valid name, phone number, and site location.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitSurveyRequest({
        clientName,
        clientPhone,
        clientEmail: clientEmail || undefined,
        buildingType,
        systemCategory,
        siteLocation,
        preferredDate: preferredDate || undefined,
        estimatedUnits: prefilledUnits,
        estimatedTotalEGP: prefilledTotalEGP,
        notes: notes || undefined,
      });
      setSubmittedId(id);
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setSiteLocation('');
      setPreferredDate('');
      setNotes('');
    } catch (err) {
      console.error(err);
      setErrorMsg(
        isAr
          ? `تعذر إرسال الطلب حالياً. يرجى المحاولة مجدداً أو الاتصال على ${MK_CONTACT.phoneDisplay}.`
          : `Failed to submit survey request. Please call ${MK_CONTACT.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-[#0B1D2E] text-[#102A43] dark:text-white safe-x"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold text-[#00B4D8] mb-2">
                {isAr ? '05. طلب معاينة ومقايسة فنية' : '05. Request Engineering Survey'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
                {isAr
                  ? 'تواصل مباشرة مع مهندسي MK-Teck'
                  : 'Connect Directly with MK-Teck Engineers'}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? 'نعاين الموقع ونراجع المخططات ونعد مقايسة واضحة شاملة الأجهزة والتركيب والضمان.'
                  : 'We inspect your site, review drawings, and prepare a detailed Bill of Quantities covering hardware, cabling, and warranty.'}
              </p>
            </div>

            {/* Direct Call & WhatsApp Action Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <a
                href={MK_CONTACT.telHref}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-3 bg-[#102A43] dark:bg-white text-white dark:text-[#102A43] font-bold text-sm rounded-lg hover:opacity-90 transition-opacity min-h-[44px]"
              >
                <Phone className="w-4 h-4 text-[#00B4D8]" />
                <span>{isAr ? 'اتصال مباشر:' : 'Call:'}</span>
                <span className="font-tech" dir="ltr">
                  {MK_CONTACT.phoneDisplay}
                </span>
              </a>

              <a
                href={MK_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-3 bg-[#00B4D8] text-[#102A43] font-bold text-sm rounded-lg hover:bg-[#38C9E8] transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isAr ? 'واتساب:' : 'WhatsApp:'}</span>
                <span className="font-tech" dir="ltr">
                  {MK_CONTACT.phoneDisplay}
                </span>
              </a>
            </div>

            <div className="space-y-4 pt-3 text-sm border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#00B4D8] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">{isAr ? 'نطاق التغطية' : 'Coverage'}</div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {isAr ? MK_CONTACT.hqAr : MK_CONTACT.hqEn}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#00B4D8] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">{isAr ? 'البريد الهندسي' : 'Engineering Email'}</div>
                  <a
                    href={`mailto:${MK_CONTACT.email}`}
                    className="font-tech text-slate-600 dark:text-slate-300 hover:text-[#00B4D8]"
                  >
                    {MK_CONTACT.email}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                <a
                  href={MK_CONTACT.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#00B4D8] text-xs font-bold transition-colors min-h-[40px] whitespace-nowrap"
                >
                  <Instagram className="w-4 h-4 text-[#00B4D8] shrink-0" />
                  <span>{isAr ? 'إنستجرام:' : 'Instagram:'}</span>
                  <span className="font-tech text-[#00B4D8]" dir="ltr">
                    @{MK_CONTACT.instagramHandle}
                  </span>
                </a>
                <a
                  href={MK_CONTACT.facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#00B4D8] text-xs font-bold transition-colors min-h-[40px] whitespace-nowrap"
                >
                  <Facebook className="w-4 h-4 text-[#00B4D8] shrink-0" />
                  <span>{isAr ? 'صفحة فيسبوك' : 'Facebook Page'}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7 bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl p-6 sm:p-8">
            {submittedId ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#00B4D8] mx-auto" />
                <h3 className="text-xl font-bold">
                  {isAr ? 'تم استلام طلب المعاينة بنجاح' : 'Survey Request Received'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {isAr
                    ? 'تم تسجيل طلبك في نظام MK-Teck وسيتم التواصل معك على الفور، أو يمكنك مراسلتنا مباشرة على واتساب.'
                    : 'Your request is logged in MK-Teck Engineering Portal. Our team will reach out shortly.'}
                </p>
                <div className="font-tech text-xs text-slate-500 dark:text-slate-400">
                  Ref: {submittedId}
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href={MK_CONTACT.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isAr ? 'تواصل عبر واتساب الآن' : 'Message on WhatsApp'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="px-5 py-2.5 bg-[#102A43] dark:bg-white text-white dark:text-[#102A43] font-bold text-xs rounded-lg cursor-pointer"
                  >
                    {isAr ? 'إرسال طلب جديد' : 'Submit Another Request'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {prefilledTotalEGP !== undefined && prefilledTotalEGP > 0 && (
                  <div className="p-3.5 rounded-lg bg-[#102A43] text-white text-xs flex items-center justify-between">
                    <span>{isAr ? 'مقايسة مرفقة من الحاسبة:' : 'Attached BOQ Estimate:'}</span>
                    <span className="font-tech font-bold text-[#00B4D8] tabular-nums">
                      {prefilledTotalEGP.toLocaleString()} EGP
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {isAr ? 'الاسم أو اسم الجهة *' : 'Full Name / Organization *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={128}
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-[#00B4D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {isAr ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={32}
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-[#00B4D8] font-tech"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {isAr ? 'نوع المنشأة' : 'Building Type'}
                    </label>
                    <select
                      value={buildingType}
                      onChange={(e) => setBuildingType(e.target.value as BuildingType)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-[#00B4D8]"
                    >
                      <option value="residential_tower">{isAr ? 'عمارة سكنية' : 'Residential Tower'}</option>
                      <option value="compound">{isAr ? 'كمبوند سكني' : 'Residential Compound'}</option>
                      <option value="office_admin">{isAr ? 'مبنى إداري / شركة' : 'Administrative / Office'}</option>
                      <option value="commercial_mall">{isAr ? 'مول / منشأة تجارية' : 'Commercial Mall'}</option>
                      <option value="villa">{isAr ? 'فيلا ذكية' : 'Smart Villa'}</option>
                      <option value="factory">{isAr ? 'مصنع / مخزن' : 'Factory / Warehouse'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {isAr ? 'المنظومة المطلوبة' : 'Requested System'}
                    </label>
                    <select
                      value={systemCategory}
                      onChange={(e) => setSystemCategory(e.target.value as SystemCategory)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-[#00B4D8]"
                    >
                      <option value="bms">{isAr ? 'أنظمة إدارة المباني BMS' : 'BMS Automation'}</option>
                      <option value="cctv">{isAr ? 'كاميرات مراقبة IP CCTV' : 'IP CCTV Surveillance'}</option>
                      <option value="intercom">{isAr ? 'إنتركم مرئي وبوابات دخول' : 'IP Intercom & Access'}</option>
                      <option value="full_low_current">{isAr ? 'تيار خفيف متكامل' : 'Full Low-Current Package'}</option>
                      <option value="smart_software">{isAr ? 'منصة مستقلة لإدارة العمارة والسكان' : 'Standalone Building Expense App'}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {isAr ? 'موقع المشروع (المنطقة / المدينة) *' : 'Site Location *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={siteLocation}
                      onChange={(e) => setSiteLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-[#00B4D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {isAr ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                    </label>
                    <input
                      type="email"
                      maxLength={254}
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-[#00B4D8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5">
                    {isAr ? 'تفاصيل إضافية أو موعد مقترح للمعاينة' : 'Technical Notes & Preferred Date'}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-[#00B4D8]"
                  />
                </div>

                {errorMsg && <p className="text-xs font-semibold text-red-600">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 bg-[#00B4D8] text-[#102A43] font-bold text-sm rounded-lg hover:bg-[#38C9E8] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? isAr
                        ? 'جارٍ الإرسال...'
                        : 'Submitting...'
                      : isAr
                      ? 'إرسال طلب المعاينة الهندسية'
                      : 'Submit Survey Request'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
