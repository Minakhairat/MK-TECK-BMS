import heroBmsImg from '../assets/images/hero_bms_control_1795863676000.jpg';
import cctvImg from '../assets/images/system_cctv_security_1795863676366.jpg';
import intercomImg from '../assets/images/system_intercom_access_1795863675905.jpg';
import bmsPanelImg from '../assets/images/system_bms_panel_1795863675629.jpg';
import mkTeckLogoImg from '../assets/images/mkteck_app_icon_1795873534417.jpg';

export const MK_IMAGES = {
  logo: mkTeckLogoImg,
  hero: heroBmsImg,
  cctv: cctvImg,
  intercom: intercomImg,
  bms: bmsPanelImg,
};

export const MK_CONTACT = {
  brandName: 'MK-Teck',
  phoneDisplay: '01200224513',
  telHref: 'tel:+201200224513',
  whatsappHref: 'https://wa.me/201200224513',
  email: 'MK@MK-TECK.com',
  instagramHandle: 'mk.teck.bms',
  instagramHref: 'https://www.instagram.com/mk.teck.bms/',
  facebookHref: 'https://www.facebook.com/share/1G11i6YB9c/?mibextid=wwXIfr',
  hqAr: 'القاهرة الكبرى — نخدم جميع المحافظات',
  hqEn: 'Greater Cairo — Serving All Governorates',
};

export const EXECUTION_WORKFLOW_STEPS = [
  {
    step: '01',
    titleAr: 'المعاينة الهندسية ودراسة المخططات',
    titleEn: 'Site Survey & Architectural Review',
    descAr:
      'زيارة ميدانية للموقع لحصر نقاط الكاميرات والإنتركم ومسارات الكابلات وأحمال التكييف والطاقة وإصدار مقايسة هندسية واضحة.',
    descEn:
      'On-site engineering inspection to map camera angles, intercom risers, cabling pathways, and BMS control points into a transparent BOQ.',
  },
  {
    step: '02',
    titleAr: 'توريد الأجهزة الأصلية والتمديدات المخفية',
    titleEn: 'Certified Hardware Supply & Concealed Cabling',
    descAr:
      'توريد معدات أصلية بضمان معتمد مع تنفيذ المواسير والراكات وكابلات النحاس الصافي أو الفايبر واختبار كل نقطة قبل التقفيل.',
    descEn:
      'Supply of OEM hardware with full warranty alongside structured Cat6A/fiber cabling, server racks, and point-by-point continuity testing.',
  },
  {
    step: '03',
    titleAr: 'البرمجة والتسليم وعقود الصيانة',
    titleEn: 'Commissioning, Software Handover & SLA',
    descAr:
      'ضبط أجهزة التسجيل وتطبيقات الهاتف ولوحات BMS أو المنصات المستقلة لإدارة المبنى مع تدريب المسؤولين وتفعيل عقود الصيانة.',
    descEn:
      'Full programming of NVRs, access controllers, BMS dashboards, or standalone building platforms with handover training and ongoing SLA.',
  },
];
