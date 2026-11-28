import React, { useState, useMemo } from 'react';
import { Pencil, Trash2, Plus, Search, Phone, MessageCircle } from 'lucide-react';
import { BuildingType, Language, MKCustomer } from '../../types';
import { saveCustomer, deleteCustomer } from '../../services/mkTeckService';
import { formatWhatsAppPhone } from '../../utils/whatsapp';

interface AdminCustomersTabProps {
  lang: Language;
  customers: MKCustomer[];
}

export const AdminCustomersTab: React.FC<AdminCustomersTabProps> = ({ lang, customers }) => {
  const isAr = lang === 'ar';
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyOrBuilding, setCompanyOrBuilding] = useState('');
  const [address, setAddress] = useState('');
  const [buildingType, setBuildingType] = useState<BuildingType>('residential_tower');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.companyOrBuilding || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setEmail('');
    setCompanyOrBuilding('');
    setAddress('');
    setBuildingType('residential_tower');
    setNotes('');
  };

  const handleEdit = (c: MKCustomer) => {
    setEditingId(c.id);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email || '');
    setCompanyOrBuilding(c.companyOrBuilding || '');
    setAddress(c.address || '');
    setBuildingType(c.buildingType || 'residential_tower');
    setNotes(c.notes || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    await saveCustomer({
      id: editingId || undefined,
      name,
      phone,
      email: email || undefined,
      companyOrBuilding: companyOrBuilding || undefined,
      address: address || undefined,
      buildingType,
      notes: notes || undefined,
    });
    resetForm();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">
            {isAr ? 'قاعدة بيانات العملاء (CRM)' : 'Customers Directory (CRM)'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isAr
              ? 'سجل بيانات العملاء والعمارات والشركات لاستدعائها مباشرة في المقايسات والفواتير.'
              : 'Save customer profiles for instant selection in quotations, invoices, and projects.'}
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'بحث بالاسم أو الهاتف...' : 'Search name or phone...'}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600"
          />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold">
            {editingId
              ? isAr
                ? 'تعديل بيانات العميل'
                : 'Edit Customer'
              : isAr
              ? 'إضافة عميل جديد'
              : 'Add New Customer'}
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
              {isAr ? 'اسم العميل / المسؤول *' : 'Customer Name *'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'رقم الهاتف / الواتساب *' : 'Phone / WhatsApp *'}
            </label>
            <input
              type="text"
              required
              minLength={6}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'البريد الإلكتروني' : 'Email'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'اسم الشركة / العمارة / الكمبوند' : 'Company / Building'}
            </label>
            <input
              type="text"
              value={companyOrBuilding}
              onChange={(e) => setCompanyOrBuilding(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'نوع المنشأة' : 'Building Type'}
            </label>
            <select
              value={buildingType}
              onChange={(e) => setBuildingType(e.target.value as BuildingType)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            >
              <option value="residential_tower">{isAr ? 'برج / عمارة سكنية' : 'Residential Tower'}</option>
              <option value="compound">{isAr ? 'كمبوند' : 'Compound'}</option>
              <option value="office_admin">{isAr ? 'مبنى إداري' : 'Office Building'}</option>
              <option value="commercial_mall">{isAr ? 'مول تجاري' : 'Commercial Mall'}</option>
              <option value="villa">{isAr ? 'فيلا خاصة' : 'Villa'}</option>
              <option value="factory">{isAr ? 'مصنع / مخزن' : 'Factory'}</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'العنوان بالتفصيل' : 'Address'}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'ملاحظات عن العميل' : 'Notes'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>
            {editingId
              ? isAr
                ? 'حفظ تعديل العميل'
                : 'Update Customer'
              : isAr
              ? 'تسجيل العميل'
              : 'Save Customer'}
          </span>
        </button>
      </form>

      {filtered.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500">
          {isAr ? 'لا يوجد عملاء مسجلون حتى الآن.' : 'No customers saved yet.'}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((c) => {
            const wa = formatWhatsAppPhone(c.phone);
            return (
              <div
                key={c.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-sm">
                    {c.name}{' '}
                    {c.companyOrBuilding && (
                      <span className="text-xs font-normal text-[#00B4D8]">
                        · {c.companyOrBuilding}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-300 font-tech">
                    {c.phone}
                    {c.email ? ` · ${c.email}` : ''}
                    {c.address ? ` · ${c.address}` : ''}
                  </div>
                  {c.notes && <div className="text-[11px] text-slate-500">{c.notes}</div>}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${c.phone}`}
                    title={isAr ? 'اتصال' : 'Call'}
                    className="p-1.5 text-[#102A43] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 rounded"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                  {wa && (
                    <a
                      href={`https://wa.me/${wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={isAr ? 'واتساب' : 'WhatsApp'}
                      className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    title={isAr ? 'تعديل' : 'Edit'}
                    className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCustomer(c.id)}
                    title={isAr ? 'حذف' : 'Delete'}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
