import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  ClipboardList,
  FolderKanban,
  Package,
  FileText,
  FileSpreadsheet,
  Users,
  Truck,
  Images,
  Star,
  UserPlus,
  Trash2,
  Plus,
  ShieldCheck,
  Check,
  Search,
  Pencil,
  Menu,
  Warehouse,
  Wallet,
  ChevronDown,
} from 'lucide-react';
import {
  AdminEmailRecord,
  BuildingType,
  CalculatorItem,
  ClientProject,
  FinanceEntry,
  InventoryMovement,
  Language,
  MKCustomer,
  MKInventoryItem,
  MKInvoice,
  MKQuotation,
  MKReview,
  MKSupplier,
  PortfolioItem,
  ProjectStage,
  SolutionPackage,
  SurveyRequest,
  SurveyStatus,
  SystemCategory,
} from '../types';
import { PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  subscribeAdminEmails,
  saveAdminEmail,
  toggleAdminEmailStatus,
  removeAdminEmail,
  subscribeSurveyRequests,
  updateSurveyRequest,
  deleteSurveyRequest,
  subscribeProjects,
  saveProject,
  deleteProject,
  subscribePackages,
  subscribeCalculatorItems,
  subscribeInvoices,
  subscribeQuotations,
  subscribeCustomers,
  subscribeSuppliers,
  subscribeAllPortfolio,
  subscribeAllReviews,
  moderateReview,
  deleteReview,
  subscribeInventory,
  subscribeInventoryMovements,
  subscribeFinanceEntries,
} from '../services/mkTeckService';
import { InvoicePreviewModal } from './InvoicePreviewModal';
import { AdminCustomersTab } from './admin/AdminCustomersTab';
import { AdminSuppliersTab } from './admin/AdminSuppliersTab';
import { AdminPricingBomTab } from './admin/AdminPricingBomTab';
import { AdminQuotationsTab } from './admin/AdminQuotationsTab';
import { AdminInvoicesTab } from './admin/AdminInvoicesTab';
import { AdminPortfolioTab } from './admin/AdminPortfolioTab';
import { AdminInventoryTab } from './admin/AdminInventoryTab';
import { AdminFinanceTab } from './admin/AdminFinanceTab';
import { UserAvatar } from './UserAvatar';

interface AdminPortalModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

type AdminTab =
  | 'surveys'
  | 'customers'
  | 'suppliers'
  | 'quotations'
  | 'invoices'
  | 'packages'
  | 'inventory'
  | 'finance'
  | 'portfolio'
  | 'projects'
  | 'reviews'
  | 'admins';

export const AdminPortalModal: React.FC<AdminPortalModalProps> = ({
  isOpen,
  lang,
  onClose,
}) => {
  const isAr = lang === 'ar';
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('surveys');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(true);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [searchTerm, setSearchTerm] = useState('');

  const toggleSidebarSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  // Firestore Collections
  const [surveys, setSurveys] = useState<SurveyRequest[]>([]);
  const [customers, setCustomers] = useState<MKCustomer[]>([]);
  const [suppliers, setSuppliers] = useState<MKSupplier[]>([]);
  const [quotations, setQuotations] = useState<MKQuotation[]>([]);
  const [invoices, setInvoices] = useState<MKInvoice[]>([]);
  const [packages, setPackages] = useState<SolutionPackage[]>([]);
  const [calculatorItems, setCalculatorItems] = useState<CalculatorItem[]>([]);
  const [inventoryItems, setInventoryItems] = useState<MKInventoryItem[]>([]);
  const [inventoryMovements, setInventoryMovements] = useState<InventoryMovement[]>([]);
  const [financeEntries, setFinanceEntries] = useState<FinanceEntry[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [reviews, setReviews] = useState<MKReview[]>([]);
  const [adminEmails, setAdminEmails] = useState<AdminEmailRecord[]>([]);

  // Shared Preview / Print Modal State (Invoice OR Quotation)
  const [previewInvoice, setPreviewInvoice] = useState<MKInvoice | null>(null);
  const [previewQuotation, setPreviewQuotation] = useState<MKQuotation | null>(null);

  // Survey Edit State
  const [editingSurvey, setEditingSurvey] = useState<SurveyRequest | null>(null);

  // Project Form State (Add + Edit)
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [projCustomerId, setProjCustomerId] = useState('');
  const [projTitle, setProjTitle] = useState('');
  const [projClientEmail, setProjClientEmail] = useState('');
  const [projClientName, setProjClientName] = useState('');
  const [projClientPhone, setProjClientPhone] = useState('');
  const [projSystem, setProjSystem] = useState<SystemCategory>('bms');
  const [projStage, setProjStage] = useState<ProjectStage>('survey');
  const [projAddress, setProjAddress] = useState('');
  const [projLink, setProjLink] = useState('');
  const [projNotes, setProjNotes] = useState('');

  // Review Edit State
  const [editingReview, setEditingReview] = useState<MKReview | null>(null);

  // Admin Team Form State (Add + Edit)
  const [editingAdminEmail, setEditingAdminEmail] = useState<string | null>(null);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('');
  const [adminStatusMsg, setAdminStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !isAdmin) return;

    const u1 = subscribeSurveyRequests(setSurveys, (e) => console.error(e));
    const u2 = subscribeCustomers(setCustomers, (e) => console.error(e));
    const u3 = subscribeSuppliers(setSuppliers, (e) => console.error(e));
    const u4 = subscribeQuotations(true, user?.email, setQuotations, (e) => console.error(e));
    const u5 = subscribeInvoices(true, user?.email, setInvoices, (e) => console.error(e));
    const u6 = subscribePackages(setPackages);
    const u7 = subscribeCalculatorItems(setCalculatorItems);
    const u8 = subscribeAllPortfolio(setPortfolioItems, (e) => console.error(e));
    const u9 = subscribeProjects(true, user?.email, setProjects, (e) => console.error(e));
    const u10 = subscribeAllReviews(setReviews, (e) => console.error(e));
    const u11 = subscribeAdminEmails(setAdminEmails, (e) => console.error(e));
    const u12 = subscribeInventory(setInventoryItems, (e) => console.error(e));
    const u13 = subscribeInventoryMovements(setInventoryMovements, (e) => console.error(e));
    const u14 = subscribeFinanceEntries(setFinanceEntries, (e) => console.error(e));

    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
      u7();
      u8();
      u9();
      u10();
      u11();
      u12();
      u13();
      u14();
    };
  }, [isOpen, isAdmin, user?.email]);

  const filteredSurveys = useMemo(() => {
    if (!searchTerm.trim()) return surveys;
    const q = searchTerm.toLowerCase();
    return surveys.filter(
      (s) =>
        s.clientName.toLowerCase().includes(q) ||
        s.clientPhone.includes(q) ||
        s.siteLocation.toLowerCase().includes(q)
    );
  }, [surveys, searchTerm]);

  if (!isOpen || !isAdmin) return null;

  // --- Preview & Print Helpers ---
  const handlePreviewInvoice = (inv: MKInvoice) => {
    setPreviewQuotation(null);
    setPreviewInvoice(inv);
  };

  const handleQuickPrintInvoice = (inv: MKInvoice) => {
    setPreviewQuotation(null);
    setPreviewInvoice(inv);
    document.body.classList.add('mk-printing-modal');
    setTimeout(() => {
      window.print();
      document.body.classList.remove('mk-printing-modal');
    }, 200);
  };

  const handlePreviewQuotation = (q: MKQuotation) => {
    setPreviewInvoice(null);
    setPreviewQuotation(q);
  };

  const handleQuickPrintQuotation = (q: MKQuotation) => {
    setPreviewInvoice(null);
    setPreviewQuotation(q);
    document.body.classList.add('mk-printing-modal');
    setTimeout(() => {
      window.print();
      document.body.classList.remove('mk-printing-modal');
    }, 200);
  };

  // --- Survey Handlers ---
  const handleSaveSurveyEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSurvey) return;
    await updateSurveyRequest(editingSurvey.id, editingSurvey);
    setEditingSurvey(null);
  };

  // --- Project Handlers ---
  const resetProjectForm = () => {
    setEditingProjId(null);
    setProjCustomerId('');
    setProjTitle('');
    setProjClientEmail('');
    setProjClientName('');
    setProjClientPhone('');
    setProjSystem('bms');
    setProjStage('survey');
    setProjAddress('');
    setProjLink('');
    setProjNotes('');
  };

  const handlePickProjectCustomer = (cid: string) => {
    setProjCustomerId(cid);
    const cust = customers.find((c) => c.id === cid);
    if (cust) {
      setProjClientName(cust.name);
      setProjClientPhone(cust.phone);
      if (cust.email) setProjClientEmail(cust.email);
      if (cust.address) setProjAddress(cust.address);
      if (!projTitle && cust.companyOrBuilding) {
        setProjTitle(cust.companyOrBuilding);
      }
    }
  };

  const handleEditProject = (p: ClientProject) => {
    setEditingProjId(p.id);
    setProjCustomerId('');
    setProjTitle(p.title);
    setProjClientEmail(p.clientEmail);
    setProjClientName(p.clientName || '');
    setProjClientPhone(p.clientPhone || '');
    setProjSystem(p.systemType);
    setProjStage(p.stage);
    setProjAddress(p.siteAddress || '');
    setProjLink(p.handoverLink || '');
    setProjNotes(p.notes || '');
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projClientEmail.trim()) return;
    await saveProject({
      id: editingProjId || undefined,
      title: projTitle,
      clientEmail: projClientEmail,
      clientName: projClientName || undefined,
      clientPhone: projClientPhone || undefined,
      systemType: projSystem,
      stage: projStage,
      siteAddress: projAddress || undefined,
      handoverLink: projLink || undefined,
      notes: projNotes || undefined,
    });
    resetProjectForm();
  };

  // --- Review Handlers ---
  const handleSaveReviewEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    await moderateReview(editingReview.id, {
      status: editingReview.status,
      rating: editingReview.rating,
      comment: editingReview.comment,
      adminReply: editingReview.adminReply,
      isFeatured: editingReview.isFeatured,
    });
    setEditingReview(null);
  };

  // --- Admin Team Handlers ---
  const resetAdminForm = () => {
    setEditingAdminEmail(null);
    setNewAdminEmail('');
    setNewAdminName('');
    setNewAdminRole('');
  };

  const handleEditAdmin = (adm: AdminEmailRecord) => {
    setEditingAdminEmail(adm.email);
    setNewAdminEmail(adm.email);
    setNewAdminName(adm.displayName || '');
    setNewAdminRole(adm.roleTitle || '');
    setAdminStatusMsg(null);
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminStatusMsg(null);
    try {
      await saveAdminEmail(newAdminEmail, newAdminName, newAdminRole, true);
      resetAdminForm();
      setAdminStatusMsg(
        isAr ? 'تم حفظ صلاحية البريد الإداري بنجاح.' : 'Admin access saved successfully.'
      );
    } catch (err) {
      setAdminStatusMsg(
        err instanceof Error ? err.message : isAr ? 'صيغة البريد غير صالحة.' : 'Invalid email.'
      );
    }
  };

  const sidebarSections: {
    id: string;
    titleAr: string;
    titleEn: string;
    items: {
      id: AdminTab;
      labelAr: string;
      labelEn: string;
      icon: React.ReactNode;
      count?: number;
    }[];
  }[] = [
    {
      id: 'clients',
      titleAr: 'قسم العملاء والمشاريع',
      titleEn: 'Clients & Projects',
      items: [
        {
          id: 'surveys',
          labelAr: 'طلبات المعاينة',
          labelEn: 'Surveys',
          icon: <ClipboardList className="w-4 h-4 shrink-0" />,
          count: surveys.length,
        },
        {
          id: 'customers',
          labelAr: 'العملاء (CRM)',
          labelEn: 'Customers',
          icon: <Users className="w-4 h-4 shrink-0" />,
          count: customers.length,
        },
        {
          id: 'projects',
          labelAr: 'مشاريع البوابة',
          labelEn: 'Client Projects',
          icon: <FolderKanban className="w-4 h-4 shrink-0" />,
          count: projects.length,
        },
      ],
    },
    {
      id: 'finance',
      titleAr: 'قسم المالية والمخازن',
      titleEn: 'Finance & Inventory',
      items: [
        {
          id: 'quotations',
          labelAr: 'المقايسات (واتساب)',
          labelEn: 'Quotations',
          icon: <FileSpreadsheet className="w-4 h-4 shrink-0" />,
          count: quotations.length,
        },
        {
          id: 'invoices',
          labelAr: 'الفواتير التفصيلية',
          labelEn: 'Invoices',
          icon: <FileText className="w-4 h-4 shrink-0" />,
          count: invoices.length,
        },
        {
          id: 'finance',
          labelAr: 'الصادر والوارد والأرباح',
          labelEn: 'Treasury & Profit',
          icon: <Wallet className="w-4 h-4 shrink-0" />,
          count: financeEntries.length,
        },
        {
          id: 'inventory',
          labelAr: 'إدارة المخزون',
          labelEn: 'Inventory',
          icon: <Warehouse className="w-4 h-4 shrink-0" />,
          count: inventoryItems.length,
        },
        {
          id: 'suppliers',
          labelAr: 'الموردين',
          labelEn: 'Suppliers',
          icon: <Truck className="w-4 h-4 shrink-0" />,
          count: suppliers.length,
        },
      ],
    },
    {
      id: 'website',
      titleAr: 'قسم الموقع',
      titleEn: 'Website & Content',
      items: [
        {
          id: 'packages',
          labelAr: 'العروض (BOM) والبنود',
          labelEn: 'BOM Offers & BOQ',
          icon: <Package className="w-4 h-4 shrink-0" />,
          count: packages.length + calculatorItems.length,
        },
        {
          id: 'portfolio',
          labelAr: 'سابقة الأعمال',
          labelEn: 'Portfolio',
          icon: <Images className="w-4 h-4 shrink-0" />,
          count: portfolioItems.length,
        },
        {
          id: 'reviews',
          labelAr: 'التقييمات',
          labelEn: 'Reviews',
          icon: <Star className="w-4 h-4 shrink-0" />,
          count: reviews.length,
        },
      ],
    },
    {
      id: 'system',
      titleAr: 'قسم الإدارة',
      titleEn: 'Administration',
      items: [
        {
          id: 'admins',
          labelAr: 'إيميلات الإدارة',
          labelEn: 'Admin Team',
          icon: <UserPlus className="w-4 h-4 shrink-0" />,
          count: adminEmails.length + 1,
        },
      ],
    },
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 bg-[#102A43]/80 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
        <div className="w-full max-w-6xl h-[100dvh] sm:h-[92vh] bg-white dark:bg-[#0B1D2E] text-[#102A43] dark:text-white sm:border border-slate-200 dark:border-slate-700 sm:rounded-xl overflow-hidden flex flex-col">
          {/* Top Bar */}
          <div className="px-3 sm:px-6 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:py-4 bg-[#102A43] text-white flex items-center justify-between gap-2 sm:gap-3 border-b border-white/10 safe-x">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen((prev) => !prev)}
                aria-label={isAr ? 'القائمة الجانبية' : 'Toggle sidebar'}
                className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold shrink-0 cursor-pointer min-h-[38px]"
              >
                {isMobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                <span>{isAr ? 'القائمة' : 'Menu'}</span>
              </button>
              <UserAvatar user={user} size="md" />
              <div className="truncate">
                <div className="text-sm font-bold truncate flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#00B4D8] shrink-0" />
                  <span className="truncate">
                    {isAr ? 'لوحة إدارة MK-Teck الهندسية' : 'MK-Teck Engineering Admin Console'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 font-tech truncate">
                  {user?.displayName ? `${user.displayName} · ` : ''}
                  {user?.email}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 text-slate-300 hover:text-white cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex flex-row overflow-hidden relative">
            {/* Mobile backdrop when vertical sidebar is open */}
            {isMobileSidebarOpen && (
              <div
                aria-hidden="true"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="md:hidden absolute inset-0 z-20 bg-[#102A43]/50 backdrop-blur-[1px]"
              />
            )}

            {/* Vertical Sidebar Navigation: Desktop always visible; Mobile completely hides when dismissed and reopens from Sidebar button */}
            <aside
              className={`${
                isMobileSidebarOpen
                  ? 'flex absolute inset-y-0 start-0 z-30 w-64 shadow-2xl'
                  : 'hidden'
              } md:static md:flex md:w-64 md:shadow-none bg-[#F1F5F9] dark:bg-[#102A43] border-e border-slate-200 dark:border-slate-700 p-3 flex-col gap-1 overflow-y-auto shrink-0 safe-bottom`}
            >
              <div className="md:hidden flex items-center justify-between pb-2 mb-1 border-b border-slate-200 dark:border-slate-700">
                <span className="text-xs font-extrabold text-[#102A43] dark:text-[#00B4D8]">
                  {isAr ? 'أقسام لوحة الإدارة' : 'Admin Sections'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  aria-label={isAr ? 'إخفاء القائمة الجانبية' : 'Hide sidebar'}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-200/80 dark:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إخفاء' : 'Hide'}</span>
                </button>
              </div>

              <div className="space-y-3">
                {sidebarSections.map((section, idx) => {
                  const isCollapsed = Boolean(collapsedSections[section.id]);
                  const hasActiveItem = section.items.some((item) => item.id === activeTab);
                  return (
                    <div
                      key={section.id}
                      className={
                        idx > 0
                          ? 'pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80'
                          : ''
                      }
                    >
                      <button
                        type="button"
                        onClick={() => toggleSidebarSection(section.id)}
                        aria-expanded={!isCollapsed}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 mb-1 text-start rounded-md text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                          hasActiveItem
                            ? 'text-[#102A43] dark:text-[#00B4D8]'
                            : 'text-slate-500 dark:text-slate-400 hover:text-[#102A43] dark:hover:text-slate-200'
                        }`}
                      >
                        <span className="truncate">
                          {isAr ? section.titleAr : section.titleEn}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                            isCollapsed ? '-rotate-90 rtl:rotate-90' : ''
                          }`}
                        />
                      </button>

                      {!isCollapsed && (
                        <div className="flex flex-col gap-1">
                          {section.items.map((t) => {
                            const isActive = activeTab === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => setActiveTab(t.id)}
                                title={isAr ? t.labelAr : t.labelEn}
                                className={`flex flex-row items-center justify-between px-3 py-2 text-start gap-2 rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer min-h-[42px] whitespace-nowrap ${
                                  isActive
                                    ? 'bg-[#102A43] dark:bg-[#00B4D8] text-white dark:text-[#102A43]'
                                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10'
                                }`}
                              >
                                <span className="flex flex-row items-center gap-2 min-w-0">
                                  {t.icon}
                                  <span className="text-xs truncate">
                                    {isAr ? t.labelAr : t.labelEn}
                                  </span>
                                </span>
                                {t.count !== undefined && (
                                  <span className="font-tech text-[11px] tabular-nums opacity-80 shrink-0">
                                    {t.count}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Main Workspace */}
            <main className="flex-1 min-w-0 p-3 sm:p-5 lg:p-6 overflow-y-auto space-y-5 sm:space-y-6 safe-bottom">
              {/* TAB 1: SURVEYS */}
              {activeTab === 'surveys' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-lg font-bold">
                      {isAr ? 'طلبات المعاينة الواردة' : 'Incoming Site Survey Requests'}
                    </h3>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder={isAr ? 'بحث بالاسم أو الهاتف...' : 'Search name or phone...'}
                        className="w-full ps-9 pe-3 py-2 text-xs rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
                      />
                    </div>
                  </div>

                  {editingSurvey && (
                    <form
                      onSubmit={handleSaveSurveyEdit}
                      className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-[#00B4D8] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#00B4D8]">
                          {isAr ? 'تعديل طلب المعاينة' : 'Edit Survey Request'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingSurvey(null)}
                          className="text-xs text-slate-500 hover:underline cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'اسم العميل' : 'Client Name'}
                          </label>
                          <input
                            type="text"
                            required
                            value={editingSurvey.clientName}
                            onChange={(e) =>
                              setEditingSurvey({ ...editingSurvey, clientName: e.target.value })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'الهاتف' : 'Phone'}
                          </label>
                          <input
                            type="text"
                            required
                            value={editingSurvey.clientPhone}
                            onChange={(e) =>
                              setEditingSurvey({ ...editingSurvey, clientPhone: e.target.value })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'الموقع' : 'Site Location'}
                          </label>
                          <input
                            type="text"
                            required
                            value={editingSurvey.siteLocation}
                            onChange={(e) =>
                              setEditingSurvey({ ...editingSurvey, siteLocation: e.target.value })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'نوع المنشأة' : 'Building Type'}
                          </label>
                          <select
                            value={editingSurvey.buildingType}
                            onChange={(e) =>
                              setEditingSurvey({
                                ...editingSurvey,
                                buildingType: e.target.value as BuildingType,
                              })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                          >
                            <option value="residential_tower">residential_tower</option>
                            <option value="compound">compound</option>
                            <option value="office_admin">office_admin</option>
                            <option value="commercial_mall">commercial_mall</option>
                            <option value="villa">villa</option>
                            <option value="factory">factory</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'التكلفة التقديرية (ج.م)' : 'Est. Total (EGP)'}
                          </label>
                          <input
                            type="number"
                            value={editingSurvey.estimatedTotalEGP ?? 0}
                            onChange={(e) =>
                              setEditingSurvey({
                                ...editingSurvey,
                                estimatedTotalEGP: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'الحالة' : 'Status'}
                          </label>
                          <select
                            value={editingSurvey.status}
                            onChange={(e) =>
                              setEditingSurvey({
                                ...editingSurvey,
                                status: e.target.value as SurveyStatus,
                              })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                          >
                            <option value="pending">pending</option>
                            <option value="scheduled">scheduled</option>
                            <option value="quoted">quoted</option>
                            <option value="completed">completed</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'ملاحظات' : 'Notes'}
                        </label>
                        <input
                          type="text"
                          value={editingSurvey.notes || ''}
                          onChange={(e) =>
                            setEditingSurvey({ ...editingSurvey, notes: e.target.value })
                          }
                          className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg cursor-pointer"
                      >
                        {isAr ? 'حفظ التعديلات' : 'Save Changes'}
                      </button>
                    </form>
                  )}

                  {filteredSurveys.length === 0 ? (
                    <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-500">
                      {isAr ? 'لا توجد طلبات معاينة حتى الآن.' : 'No survey requests yet.'}
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
                      <table className="w-full text-xs text-start">
                        <thead className="bg-[#F1F5F9] dark:bg-[#102A43] border-b border-slate-200 dark:border-slate-700">
                          <tr>
                            <th className="p-3">{isAr ? 'العميل' : 'Client'}</th>
                            <th className="p-3">{isAr ? 'الهاتف والموقع' : 'Phone & Site'}</th>
                            <th className="p-3">{isAr ? 'النظام' : 'System'}</th>
                            <th className="p-3">{isAr ? 'التقدير' : 'Est. Total'}</th>
                            <th className="p-3">{isAr ? 'الحالة' : 'Status'}</th>
                            <th className="p-3">{isAr ? 'تعديل / حذف' : 'Actions'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700 tabular-nums">
                          {filteredSurveys.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                              <td className="p-3">
                                <div className="font-bold">{s.clientName}</div>
                                <div className="text-[11px] text-slate-500">{s.buildingType}</div>
                              </td>
                              <td className="p-3">
                                <div className="font-tech">{s.clientPhone}</div>
                                <div className="text-[11px] text-slate-500">{s.siteLocation}</div>
                              </td>
                              <td className="p-3 font-semibold">{s.systemCategory}</td>
                              <td className="p-3 font-tech">
                                {s.estimatedTotalEGP ? `${s.estimatedTotalEGP.toLocaleString()} EGP` : '—'}
                              </td>
                              <td className="p-3">
                                <select
                                  value={s.status}
                                  onChange={(e) =>
                                    updateSurveyRequest(s.id, { status: e.target.value as SurveyStatus })
                                  }
                                  className="px-2 py-1 rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 text-xs"
                                >
                                  <option value="pending">pending</option>
                                  <option value="scheduled">scheduled</option>
                                  <option value="quoted">quoted</option>
                                  <option value="completed">completed</option>
                                  <option value="cancelled">cancelled</option>
                                </select>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingSurvey(s)}
                                    title={isAr ? 'تعديل' : 'Edit'}
                                    className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteSurveyRequest(s.id)}
                                    title={isAr ? 'حذف' : 'Delete'}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CUSTOMERS CRM */}
              {activeTab === 'customers' && (
                <AdminCustomersTab lang={lang} customers={customers} />
              )}

              {/* TAB 3: SUPPLIERS REGISTRY */}
              {activeTab === 'suppliers' && (
                <AdminSuppliersTab lang={lang} suppliers={suppliers} />
              )}

              {/* TAB 4: QUOTATIONS (WHATSAPP + PRINT + CONVERT) */}
              {activeTab === 'quotations' && (
                <AdminQuotationsTab
                  lang={lang}
                  quotations={quotations}
                  customers={customers}
                  calculatorItems={calculatorItems}
                  invoicesCount={invoices.length}
                  onPreview={handlePreviewQuotation}
                  onQuickPrint={handleQuickPrintQuotation}
                  onConvertedToInvoice={() => setActiveTab('invoices')}
                />
              )}

              {/* TAB 5: DETAILED ITEMIZED INVOICES */}
              {activeTab === 'invoices' && (
                <AdminInvoicesTab
                  lang={lang}
                  invoices={invoices}
                  customers={customers}
                  calculatorItems={calculatorItems}
                  onPreview={handlePreviewInvoice}
                  onQuickPrint={handleQuickPrintInvoice}
                />
              )}

              {/* TAB 6: BOM PACKAGES & BOQ CATALOG WITH SUPPLIER */}
              {activeTab === 'packages' && (
                <AdminPricingBomTab
                  lang={lang}
                  packages={packages}
                  calculatorItems={calculatorItems}
                  suppliers={suppliers}
                  inventoryItems={inventoryItems}
                />
              )}

              {/* TAB 6B: WAREHOUSE INVENTORY */}
              {activeTab === 'inventory' && (
                <AdminInventoryTab
                  lang={lang}
                  calculatorItems={calculatorItems}
                  inventoryItems={inventoryItems}
                  movements={inventoryMovements}
                />
              )}

              {/* TAB 6C: TREASURY, INBOUND/OUTBOUND, EXPENSES & PROFIT */}
              {activeTab === 'finance' && (
                <AdminFinanceTab
                  lang={lang}
                  entries={financeEntries}
                  invoices={invoices}
                  calculatorItems={calculatorItems}
                  inventoryItems={inventoryItems}
                />
              )}

              {/* TAB 7: PORTFOLIO SHOWCASE */}
              {activeTab === 'portfolio' && (
                <AdminPortfolioTab lang={lang} portfolioItems={portfolioItems} />
              )}

              {/* TAB 8: CLIENT PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleSaveProject}
                    className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingProjId
                          ? isAr
                            ? 'تعديل بيانات المشروع'
                            : 'Edit Client Project'
                          : isAr
                          ? 'إضافة مشروع عميل جديد'
                          : 'Assign New Client Project'}
                      </h3>
                      {editingProjId && (
                        <button
                          type="button"
                          onClick={resetProjectForm}
                          className="text-xs text-slate-500 hover:underline cursor-pointer"
                        >
                          {isAr ? 'إلغاء التعديل' : 'Cancel Edit'}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'استدعاء عميل مسجل (اختياري)' : 'Pick Registered Customer'}
                        </label>
                        <select
                          value={projCustomerId}
                          onChange={(e) => handlePickProjectCustomer(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        >
                          <option value="">
                            {isAr ? '-- إدخال يدوي أو اختر عميل --' : '-- Manual / Select --'}
                          </option>
                          {customers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.phone})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'اسم المشروع *' : 'Project Title *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={projTitle}
                          onChange={(e) => setProjTitle(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'بريد العميل (لدخول البوابة) *' : 'Client Email *'}
                        </label>
                        <input
                          type="email"
                          required
                          value={projClientEmail}
                          onChange={(e) => setProjClientEmail(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'نوع المنظومة' : 'System Type'}
                        </label>
                        <select
                          value={projSystem}
                          onChange={(e) => setProjSystem(e.target.value as SystemCategory)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        >
                          <option value="bms">BMS</option>
                          <option value="cctv">CCTV</option>
                          <option value="intercom">Intercom</option>
                          <option value="full_low_current">Full Low-Current</option>
                          <option value="smart_software">Building Expense Software</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'اسم العميل' : 'Client Name'}
                        </label>
                        <input
                          type="text"
                          value={projClientName}
                          onChange={(e) => setProjClientName(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'هاتف العميل' : 'Client Phone'}
                        </label>
                        <input
                          type="text"
                          value={projClientPhone}
                          onChange={(e) => setProjClientPhone(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'مرحلة التنفيذ' : 'Stage'}
                        </label>
                        <select
                          value={projStage}
                          onChange={(e) => setProjStage(e.target.value as ProjectStage)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        >
                          <option value="survey">survey</option>
                          <option value="supply">supply</option>
                          <option value="installation">installation</option>
                          <option value="commissioning">commissioning</option>
                          <option value="handed_over">handed_over</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'عنوان الموقع' : 'Site Address'}
                        </label>
                        <input
                          type="text"
                          value={projAddress}
                          onChange={(e) => setProjAddress(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'رابط ملفات التسليم أو المنصة المستقلة' : 'Handover / Portal URL'}
                        </label>
                        <input
                          type="url"
                          value={projLink}
                          onChange={(e) => setProjLink(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {editingProjId
                          ? isAr
                            ? 'تحديث المشروع'
                            : 'Update Project'
                          : isAr
                          ? 'حفظ المشروع'
                          : 'Save Project'}
                      </span>
                    </button>
                  </form>

                  <div className="space-y-3">
                    {projects.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-bold text-sm">{p.title}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-300 font-tech">
                            {p.clientEmail} · {p.systemType} · {p.stage}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={p.stage}
                            onChange={(e) =>
                              saveProject({ ...p, stage: e.target.value as ProjectStage })
                            }
                            className="px-2.5 py-1.5 text-xs rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
                          >
                            <option value="survey">survey</option>
                            <option value="supply">supply</option>
                            <option value="installation">installation</option>
                            <option value="commissioning">commissioning</option>
                            <option value="handed_over">handed_over</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleEditProject(p)}
                            title={isAr ? 'تعديل' : 'Edit'}
                            className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProject(p.id)}
                            title={isAr ? 'حذف' : 'Delete'}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 9: REVIEWS */}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold">
                    {isAr ? 'إدارة ومراجعة تقييمات العملاء' : 'Client Reviews Moderation'}
                  </h3>

                  {editingReview && (
                    <form
                      onSubmit={handleSaveReviewEdit}
                      className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-[#00B4D8] space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[#00B4D8]">
                          {isAr ? 'تعديل التقييم والرد' : 'Edit Review & Reply'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingReview(null)}
                          className="text-xs text-slate-500 cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'نص التقييم' : 'Comment'}
                          </label>
                          <input
                            type="text"
                            value={editingReview.comment}
                            onChange={(e) =>
                              setEditingReview({ ...editingReview, comment: e.target.value })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            {isAr ? 'رد MK-Teck' : 'Admin Reply'}
                          </label>
                          <input
                            type="text"
                            value={editingReview.adminReply || ''}
                            onChange={(e) =>
                              setEditingReview({ ...editingReview, adminReply: e.target.value })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg cursor-pointer"
                      >
                        {isAr ? 'حفظ التعديل' : 'Save Review'}
                      </button>
                    </form>
                  )}

                  {reviews.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      {isAr ? 'لا توجد تقييمات مرسلة حالياً.' : 'No reviews submitted yet.'}
                    </p>
                  ) : (
                    reviews.map((r) => (
                      <div
                        key={r.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-bold text-sm">
                            {r.authorName} · <span className="text-[#00B4D8]">{r.rating}/5</span>
                          </div>
                          <span className="text-xs font-tech">{r.status}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{r.comment}</p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => moderateReview(r.id, { status: 'approved' })}
                            className="px-3 py-1 text-xs font-bold bg-[#00B4D8] text-[#102A43] rounded cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{isAr ? 'اعتماد ونشر' : 'Approve'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateReview(r.id, { status: 'rejected' })}
                            className="px-3 py-1 text-xs font-bold bg-slate-200 dark:bg-slate-700 rounded cursor-pointer"
                          >
                            {isAr ? 'رفض' : 'Reject'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingReview(r)}
                            className="px-3 py-1 text-xs font-bold bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 rounded cursor-pointer inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#00B4D8]" />
                            <span>{isAr ? 'تعديل / رد' : 'Edit / Reply'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteReview(r.id)}
                            className="p-1.5 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 10: DYNAMIC ADMIN EMAILS */}
              {activeTab === 'admins' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold mb-1">
                      {isAr ? 'إدارة صلاحيات إيميلات الأدمن' : 'Authorized Admin Emails Management'}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {isAr
                        ? 'الإيميل الأساسي الوحيد المحمي هو بريدك الرئيسي، ويمكنك من هنا إضافة أو تعديل أو إيقاف أو حذف أي إيميل أدمن إضافي.'
                        : 'Only your primary master email is hardcoded. Add, edit, pause, or remove secondary admin emails below.'}
                    </p>
                  </div>

                  {/* Primary Master Admin Card (Protected) */}
                  <div className="p-4 rounded-xl bg-[#102A43] text-white border border-[#00B4D8]/60 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-[#00B4D8]">
                        {isAr ? 'المسؤول الأساسي الوحيد (محمي)' : 'Primary Master Admin (Protected)'}
                      </div>
                      <div className="font-tech text-sm font-bold mt-0.5">
                        {PRIMARY_ADMIN_EMAIL}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#00B4D8]">
                      {isAr ? 'صلاحية كاملة دائمة' : 'Permanent Full Access'}
                    </span>
                  </div>

                  {/* Add / Edit Admin Email Form */}
                  <form
                    onSubmit={handleSaveAdmin}
                    className="p-5 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold">
                        {editingAdminEmail
                          ? isAr
                            ? 'تعديل بيانات الأدمن'
                            : 'Edit Admin Record'
                          : isAr
                          ? 'إضافة إيميل أدمن جديد'
                          : 'Grant Admin Access to New Email'}
                      </h4>
                      {editingAdminEmail && (
                        <button
                          type="button"
                          onClick={resetAdminForm}
                          className="text-xs text-slate-500 cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'البريد الإلكتروني (Google) *' : 'Google Email *'}
                        </label>
                        <input
                          type="email"
                          required
                          disabled={Boolean(editingAdminEmail)}
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          placeholder="engineer@company.com"
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'الاسم' : 'Full Name'}
                        </label>
                        <input
                          type="text"
                          value={newAdminName}
                          onChange={(e) => setNewAdminName(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">
                          {isAr ? 'المسمى الوظيفي' : 'Role Title'}
                        </label>
                        <input
                          type="text"
                          value={newAdminRole}
                          onChange={(e) => setNewAdminRole(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                        />
                      </div>
                    </div>
                    {adminStatusMsg && (
                      <p className="text-xs font-semibold text-[#00B4D8]">{adminStatusMsg}</p>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>
                        {editingAdminEmail
                          ? isAr
                            ? 'حفظ تعديل الأدمن'
                            : 'Save Admin Changes'
                          : isAr
                          ? 'منح صلاحية الأدمن'
                          : 'Add Admin Email'}
                      </span>
                    </button>
                  </form>

                  {/* Dynamic Admins List */}
                  <div className="space-y-2">
                    {adminEmails.length === 0 ? (
                      <div className="p-6 text-center rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                        {isAr
                          ? 'لم يتم إضافة إيميلات أدمن إضافية بعد.'
                          : 'No secondary admin emails added yet.'}
                      </div>
                    ) : (
                      adminEmails.map((adm) => (
                        <div
                          key={adm.email}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-tech text-sm font-bold">{adm.email}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-300">
                              {adm.displayName || '—'} · {adm.roleTitle || 'Admin'}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleAdminEmailStatus(adm.email, !adm.isActive)}
                              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                                adm.isActive
                                  ? 'bg-[#00B4D8]/20 text-[#102A43] dark:text-[#00B4D8]'
                                  : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {adm.isActive ? (isAr ? 'مفعل' : 'Active') : isAr ? 'موقوف' : 'Paused'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditAdmin(adm)}
                              title={isAr ? 'تعديل' : 'Edit'}
                              className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeAdminEmail(adm.email)}
                              title={isAr ? 'حذف' : 'Remove admin'}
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
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Portal-Rendered Invoice OR Quotation Preview & Print Modal */}
      <InvoicePreviewModal
        invoice={previewInvoice}
        quotation={previewQuotation}
        lang={lang}
        onClose={() => {
          setPreviewInvoice(null);
          setPreviewQuotation(null);
        }}
      />
    </>
  );
};
