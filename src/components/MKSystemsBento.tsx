import React, { useState } from 'react';
import { Camera, KeyRound, Cpu, Network, AppWindow, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';
import { MK_IMAGES } from '../data/mkContent';
import { scrollToSection } from '../utils/scroll';

interface MKSystemsBentoProps {
  lang: Language;
  onSelectSystemForSurvey: (system: 'cctv' | 'intercom' | 'bms' | 'smart_software') => void;
}

export const MKSystemsBento: React.FC<MKSystemsBentoProps> = ({
  lang,
  onSelectSystemForSurvey,
}) => {
  const isAr = lang === 'ar';
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <>
      {/* Section 1: Low-Current Hardware & Installation Capabilities */}
      <section
        id="systems"
        className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-[#0B1D2E] text-[#102A43] dark:text-white border-b border-slate-200 dark:border-slate-800 safe-x"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-bold text-[#00B4D8] mb-2">
              {isAr ? '01. أنظمة التيار الخفيف والأمن' : '01. Low-Current & Security Infrastructure'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
              {isAr
                ? 'توريد وتركيب كافة تجهيزات التيار الخفيف بمعايير هندسية دقيقة'
                : 'Certified Hardware Supply, Concealed Cabling & Commissioning'}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
              {isAr
                ? 'ننفذ البنية التحتية الكاملة للتيار الخفيف بداية من دراسة المخططات وتمديد الكابلات وحتى التوريد والبرمجة والربط المركزي.'
                : 'We design, supply, wire, and configure complete building low-current systems with clean rack termination and official OEM warranties.'}
            </p>
          </div>

          {/* Asymmetric Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Marquee Card 1: CCTV */}
            <article className="lg:col-span-6 bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] w-full bg-[#102A43] overflow-hidden">
                {!failedImages.cctv ? (
                  <img
                    src={MK_IMAGES.cctv}
                    alt={isAr ? 'كاميرات مراقبة IP من MK-Teck' : 'MK-Teck IP Security Cameras'}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed('cctv')}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#00B4D8]">
                    <Camera className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-300 mb-2">
                    {isAr ? 'IP 4K · ColorVu · ANPR · NVR' : 'IP 4K · ColorVu · ANPR · NVR'}
                  </div>
                  <h3 className="text-xl font-bold mb-2">
                    {isAr ? 'كاميرات المراقبة الذكية والتحليلات الأمنية' : 'IP Surveillance & AI Video Analytics'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {isAr
                      ? 'تغطية شاملة للمداخل، الجراجات، والمحيط الخارجي مع تسجيل مستمر 24/7 وكشف تلقائي للوحات السيارات والحركة.'
                      : 'Complete coverage for lobbies, garages, and perimeters with 24/7 NVR retention, LPR vehicle recognition, and remote mobile alerts.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSystemForSurvey('cctv')}
                  className="self-start text-xs font-bold text-[#102A43] dark:text-[#00B4D8] hover:underline underline-offset-4 cursor-pointer"
                >
                  {isAr ? 'اطلب مقايسة كاميرات ←' : 'Request CCTV Quote →'}
                </button>
              </div>
            </article>

            {/* Marquee Card 2: Intercom & Access Control */}
            <article className="lg:col-span-6 bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] w-full bg-[#102A43] overflow-hidden">
                {!failedImages.intercom ? (
                  <img
                    src={MK_IMAGES.intercom}
                    alt={isAr ? 'إنتركم مرئي وبوابات تحكم الدخول' : 'MK-Teck IP Video Intercom & Access'}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed('intercom')}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#00B4D8]">
                    <KeyRound className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-300 mb-2">
                    {isAr ? 'SIP Video Intercom · RFID · Face ID' : 'SIP Video Intercom · RFID · Face ID'}
                  </div>
                  <h3 className="text-xl font-bold mb-2">
                    {isAr ? 'الإنتركم المرئي الشبكي وأنظمة التحكم في الدخول' : 'IP Video Intercom & Smart Access Control'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {isAr
                      ? 'شاشات لمس داخلية لكل وحدة، ربط مباشر على الموبايل لفتح الباب عن بعد، بوابات إلكترونية وأقفال ذكية بالبصمة والكارت.'
                      : 'HD indoor touch stations, smartphone door release, RFID/biometric turnstiles, and electromagnetic locks for residential towers.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSystemForSurvey('intercom')}
                  className="self-start text-xs font-bold text-[#102A43] dark:text-[#00B4D8] hover:underline underline-offset-4 cursor-pointer"
                >
                  {isAr ? 'اطلب منظومة إنتركم ←' : 'Request Intercom Quote →'}
                </button>
              </div>
            </article>

            {/* Secondary Capability Strip: Networks, Fire Alarm, Sound */}
            <div className="lg:col-span-4 bg-white dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl p-6">
              <Network className="w-6 h-6 text-[#00B4D8] mb-3" />
              <h3 className="text-base font-bold mb-2">
                {isAr ? 'شبكات الفايبر والربط الهيكلي' : 'Structured Cabling & Fiber'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? 'تأسيس نقاط Cat6/Cat6A وكابلات الألياف الضوئية وتجهيز غرف السيرفرات والراكات مع اختبار واعتماد كل نقطة.'
                  : 'Cat6A & fiber-optic backbones, patch panels, PoE switches, and neatly dressed server racks.'}
              </p>
            </div>

            <div className="lg:col-span-4 bg-white dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl p-6">
              <Cpu className="w-6 h-6 text-[#00B4D8] mb-3" />
              <h3 className="text-base font-bold mb-2">
                {isAr ? 'إنذار الحريق والصوتيات العامة' : 'Fire Alarm & Public Address'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? 'لوحات إنذار حريق معنونة وعادية، حساسات دخان وحرارة، وأنظمة إذاعة داخلية وإخلاء صوتي للمباني والمولات.'
                  : 'Addressable & conventional fire alarm panels, smoke detectors, and multi-zone PA speaker systems.'}
              </p>
            </div>

            <div className="lg:col-span-4 bg-white dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl p-6">
              <CheckCircle2 className="w-6 h-6 text-[#00B4D8] mb-3" />
              <h3 className="text-base font-bold mb-2">
                {isAr ? 'عقود الصيانة والدعم الفني SLA' : 'Preventive Maintenance & SLAs'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? 'زيارات دورية لفحص الهاردات، الكابلات، واللوحات، مع استجابة فورية لأي عطل لضمان استمرارية التشغيل.'
                  : 'Scheduled quarterly checkups, firmware updates, and rapid-response on-site engineering SLAs.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: BMS & Custom Standalone Building Software Solutions */}
      <section
        id="bms-software"
        className="py-12 sm:py-16 lg:py-20 bg-[#F1F5F9] dark:bg-[#102A43] text-[#102A43] dark:text-white border-b border-slate-200 dark:border-slate-700 safe-x"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left/Right: BMS Hardware + Software Split */}
            <div className="lg:col-span-5">
              <div className="h-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#102A43]">
                {!failedImages.bms ? (
                  <img
                    src={MK_IMAGES.bms}
                    alt={isAr ? 'لوحة تحكم BMS لإدارة المباني' : 'MK-Teck BMS Control Panel'}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed('bms')}
                    className="w-full h-full min-h-[300px] object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[300px] flex items-center justify-center text-[#00B4D8]">
                    <Cpu className="w-12 h-12" />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs font-bold text-[#00B4D8] mb-2">
                  {isAr
                    ? '02. BMS والحلول البرمجية المتكاملة'
                    : '02. BMS Automation & Dedicated Software'}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
                  {isAr
                    ? 'أنظمة إدارة المباني الذكية BMS ومنصات إدارة العمارات المستقلة'
                    : 'Building Management Systems (BMS) & Dedicated Resident Platforms'}
                </h2>
                <p className="text-slate-600 dark:text-slate-200 text-base leading-relaxed">
                  {isAr
                    ? 'لا نكتفي بتركيب الأجهزة فقط؛ في MK-Teck ندمج العتاد الهندسي مع برمجيات ذكية تمنح ملاك المباني واتحاد الشاغلين تحكماً كاملاً وشفافية مالية مطلقة.'
                    : 'MK-Teck bridges field hardware with purpose-built software—delivering both centralized BMS telemetry and dedicated standalone building management portals.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 rounded-xl p-5">
                  <h3 className="text-base font-bold mb-2">
                    {isAr ? 'أتمتة المباني BMS والتحكم في الطاقة' : 'BMS Telemetry & Energy Automation'}
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <li>
                      {isAr
                        ? '• مراقبة التكييف المركزي HVAC والمبردات والطلمبات'
                        : '• Centralized HVAC, chillers, & booster pump monitoring'}
                    </li>
                    <li>
                      {isAr
                        ? '• عدادات استهلاك الكهرباء والمياه وجدولة الإضاءة'
                        : '• Smart kWh & water metering with scheduled lighting'}
                    </li>
                    <li>
                      {isAr
                        ? '• تحسين كفاءة استهلاك الطاقة عبر وحدات DDC'
                        : '• Smart energy optimization via BACnet / Modbus DDC'}
                    </li>
                  </ul>
                </div>

                <div className="bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <AppWindow className="w-4 h-4 text-[#00B4D8] shrink-0" />
                    <h3 className="text-base font-bold">
                      {isAr
                        ? 'منصة منفصلة لإدارة العمارة والسكان'
                        : 'Standalone Building & Resident Software'}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                    {isAr
                      ? 'نصمم لكل عمارة أو كمبوند برنامجاً مستقلاً خاصاً بها يتيح لكل ساكن متابعة مصروفات المبنى، تجميع الاشتراكات، ومعرفة من سدد ومن لم يسدد بشفافية كاملة.'
                      : 'We build standalone isolated software platforms per building so every resident clearly tracks building expenses, collections, and who has paid vs. pending dues.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectSystemForSurvey('smart_software')}
                    className="text-xs font-bold text-[#00B4D8] hover:underline cursor-pointer"
                  >
                    {isAr ? 'اطلب تطوير منصة خاصة لمبناك ←' : 'Request Dedicated Building App →'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectSystemForSurvey('bms')}
                  className="px-5 py-3 bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43] font-bold text-sm rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {isAr ? 'احجز استشارة نظام BMS' : 'Book BMS Engineering Consultation'}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('packages')}
                  className="px-5 py-3 bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 text-[#102A43] dark:text-white font-semibold text-sm rounded-lg hover:border-[#00B4D8] transition-colors cursor-pointer"
                >
                  {isAr ? 'احسب التكلفة التقديرية' : 'Open Cost Estimator'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
