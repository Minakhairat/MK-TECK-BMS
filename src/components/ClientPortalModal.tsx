import React, { useState, useEffect } from 'react';
import { X, ExternalLink, FileText, FileSpreadsheet, Send, FolderKanban, Eye } from 'lucide-react';
import { Language, ClientProject, MKInvoice, MKQuotation, ProjectTicket } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  subscribeProjects,
  subscribeInvoices,
  subscribeQuotations,
  subscribeProjectTickets,
  createProjectTicket,
} from '../services/mkTeckService';
import { InvoicePreviewModal } from './InvoicePreviewModal';
import { UserAvatar } from './UserAvatar';

interface ClientPortalModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const ClientPortalModal: React.FC<ClientPortalModalProps> = ({
  isOpen,
  lang,
  onClose,
}) => {
  const isAr = lang === 'ar';
  const { user } = useAuth();
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [invoices, setInvoices] = useState<MKInvoice[]>([]);
  const [quotations, setQuotations] = useState<MKQuotation[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [tickets, setTickets] = useState<ProjectTicket[]>([]);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [sendingTicket, setSendingTicket] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<MKInvoice | null>(null);
  const [previewQuotation, setPreviewQuotation] = useState<MKQuotation | null>(null);

  useEffect(() => {
    if (!isOpen || !user?.email) return;
    const unsubProj = subscribeProjects(false, user.email, (items) => {
      setProjects(items);
      if (items.length > 0 && !selectedProjectId) {
        setSelectedProjectId(items[0].id);
      }
    });
    const unsubInv = subscribeInvoices(false, user.email, (items) => setInvoices(items));
    const unsubQt = subscribeQuotations(false, user.email, (items) => setQuotations(items));
    return () => {
      unsubProj();
      unsubInv();
      unsubQt();
    };
  }, [isOpen, user?.email]);

  useEffect(() => {
    if (!isOpen || !selectedProjectId) return;
    const unsub = subscribeProjectTickets(selectedProjectId, (items) => setTickets(items));
    return () => unsub();
  }, [isOpen, selectedProjectId]);

  if (!isOpen || !user) return null;

  const handleSendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !ticketSubject.trim() || !ticketMessage.trim()) return;
    setSendingTicket(true);
    try {
      await createProjectTicket(selectedProjectId, ticketSubject, ticketMessage);
      setTicketSubject('');
      setTicketMessage('');
    } finally {
      setSendingTicket(false);
    }
  };

  const stageLabel = (stage: ClientProject['stage']) => {
    const map: Record<ClientProject['stage'], { ar: string; en: string }> = {
      survey: { ar: 'معاينة وتصميم', en: 'Site Survey' },
      supply: { ar: 'توريد الأجهزة', en: 'Hardware Supply' },
      installation: { ar: 'تركيب وتأسيس', en: 'Installation' },
      commissioning: { ar: 'برمجة واختبار', en: 'Commissioning' },
      handed_over: { ar: 'تم التسليم والضمان', en: 'Handed Over' },
    };
    return isAr ? map[stage].ar : map[stage].en;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/80 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-4xl h-[100dvh] sm:h-auto sm:max-h-[90vh] bg-white dark:bg-[#0B1D2E] text-[#102A43] dark:text-white sm:border border-slate-200 dark:border-slate-700 sm:rounded-xl overflow-hidden flex flex-col">
        <div className="px-4 sm:px-6 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:py-4 bg-[#102A43] text-white flex items-center justify-between gap-3 safe-x">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar user={user} size="md" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold truncate">
                {isAr ? 'بوابة عملاء MK-Teck' : 'MK-Teck Client Portal'}
              </h2>
              <p className="text-xs text-slate-300 font-tech truncate">
                {user.displayName ? `${user.displayName} · ` : ''}
                {user.email}
              </p>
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

        <div className="p-4 sm:p-6 overflow-y-auto space-y-8 safe-bottom">
          {/* Projects */}
          <div>
            <h3 className="text-base font-bold mb-3 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#00B4D8]" />
              <span>{isAr ? 'مشاريعي وتنفيذ الأنظمة' : 'My Projects & Installations'}</span>
            </h3>

            {projects.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300">
                {isAr
                  ? 'لا توجد مشاريع مسجلة حالياً على هذا البريد الإلكتروني.'
                  : 'No projects assigned to this email yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProjectId(p.id)}
                    className={`p-5 rounded-xl border cursor-pointer transition-colors ${
                      selectedProjectId === p.id
                        ? 'bg-[#102A43] text-white border-[#00B4D8]'
                        : 'bg-[#F1F5F9] dark:bg-[#102A43] border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="text-xs text-[#00B4D8] font-bold mb-1">
                      {p.systemType.toUpperCase()} · {stageLabel(p.stage)}
                    </div>
                    <div className="font-bold text-base mb-1">{p.title}</div>
                    {p.siteAddress && (
                      <div className="text-xs opacity-80 mb-2">{p.siteAddress}</div>
                    )}
                    {p.handoverLink && (
                      <a
                        href={p.handoverLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00B4D8] hover:underline mt-2"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isAr ? 'ملفات التسليم / رابط النظام' : 'Handover Files / Portal'}</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Support Tickets for Selected Project */}
          {selectedProjectId && (
            <div className="bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
              <h4 className="font-bold text-sm">
                {isAr ? 'تذاكر الدعم الفني والمتابعة' : 'Technical Support Tickets'}
              </h4>
              <form onSubmit={handleSendTicket} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder={isAr ? 'عنوان الطلب / الملاحظة' : 'Subject'}
                  className="sm:col-span-4 px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
                <input
                  type="text"
                  required
                  maxLength={1000}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder={isAr ? 'تفاصيل التعديل أو الدعم المطلوب...' : 'Details...'}
                  className="sm:col-span-6 px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
                />
                <button
                  type="submit"
                  disabled={sendingTicket}
                  className="sm:col-span-2 px-3 py-2 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إرسال' : 'Send'}</span>
                </button>
              </form>

              {tickets.length > 0 && (
                <div className="space-y-2 pt-2">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span>{t.subject}</span>
                        <span className="text-[#00B4D8]">{t.status}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{t.message}</p>
                      {t.adminReply && (
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-[#00B4D8]">
                          MK-Teck: {t.adminReply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quotations */}
          {quotations.length > 0 && (
            <div>
              <h3 className="text-base font-bold mb-3 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#00B4D8]" />
                <span>{isAr ? 'عروض الأسعار والمقايسات' : 'Engineering Quotations'}</span>
              </h3>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
                <table className="w-full text-xs text-start">
                  <thead className="bg-[#F1F5F9] dark:bg-[#102A43] border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3">{isAr ? 'رقم المقايسة' : 'Ref'}</th>
                      <th className="p-3">{isAr ? 'المشروع' : 'Project'}</th>
                      <th className="p-3">{isAr ? 'الإجمالي' : 'Total'}</th>
                      <th className="p-3">{isAr ? 'الحالة' : 'Status'}</th>
                      <th className="p-3">{isAr ? 'عرض / طباعة' : 'View'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700 tabular-nums">
                    {quotations.map((q) => (
                      <tr key={q.id}>
                        <td className="p-3 font-tech">{q.quotationNumber}</td>
                        <td className="p-3 font-semibold">{q.projectTitle}</td>
                        <td className="p-3 font-tech font-bold">
                          {q.totalEGP.toLocaleString()} EGP
                        </td>
                        <td className="p-3 font-semibold text-[#00B4D8]">{q.status}</td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewInvoice(null);
                              setPreviewQuotation(q);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#00B4D8]" />
                            <span>{isAr ? 'عرض / طباعة' : 'View / Print'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Invoices */}
          <div>
            <h3 className="text-base font-bold mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#00B4D8]" />
              <span>{isAr ? 'الفواتير التفصيلية' : 'Detailed Invoices'}</span>
            </h3>
            {invoices.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'لا توجد فواتير مسجلة.' : 'No invoices available.'}
              </p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
                <table className="w-full text-xs text-start">
                  <thead className="bg-[#F1F5F9] dark:bg-[#102A43] border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3">{isAr ? 'المرجع' : 'Ref'}</th>
                      <th className="p-3">{isAr ? 'المشروع' : 'Project'}</th>
                      <th className="p-3">{isAr ? 'الإجمالي' : 'Total'}</th>
                      <th className="p-3">{isAr ? 'الحالة' : 'Status'}</th>
                      <th className="p-3">{isAr ? 'عرض / طباعة' : 'View'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700 tabular-nums">
                    {invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="p-3 font-tech">{inv.invoiceNumber}</td>
                        <td className="p-3 font-semibold">{inv.projectTitle}</td>
                        <td className="p-3 font-tech font-bold">
                          {inv.totalEGP.toLocaleString()} EGP
                        </td>
                        <td className="p-3 font-semibold text-[#00B4D8]">{inv.paymentStatus}</td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewQuotation(null);
                              setPreviewInvoice(inv);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#00B4D8]" />
                            <span>{isAr ? 'عرض / طباعة' : 'View / Print'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      <InvoicePreviewModal
        invoice={previewInvoice}
        quotation={previewQuotation}
        lang={lang}
        onClose={() => {
          setPreviewInvoice(null);
          setPreviewQuotation(null);
        }}
      />
    </div>
  );
};
