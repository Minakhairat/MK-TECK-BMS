import React, { useState, useMemo } from 'react';
import { Pencil, Trash2, Plus, Search, Phone, MessageCircle } from 'lucide-react';
import { Language, MKSupplier } from '../../types';
import { saveSupplier, deleteSupplier } from '../../services/mkTeckService';
import { formatWhatsAppPhone } from '../../utils/whatsapp';

interface AdminSuppliersTabProps {
  lang: Language;
  suppliers: MKSupplier[];
}

export const AdminSuppliersTab: React.FC<AdminSuppliersTabProps> = ({ lang, suppliers }) => {
  const isAr = lang === 'ar';
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return suppliers;
    const q = search.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.phone.includes(q) ||
        (s.specialty || '').toLowerCase().includes(q) ||
        (s.contactPerson || '').toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setSpecialty('');
    setAddress('');
    setNotes('');
  };

  const handleEdit = (s: MKSupplier) => {
    setEditingId(s.id);
    setName(s.name);
    setContactPerson(s.contactPerson || '');
    setPhone(s.phone);
    setEmail(s.email || '');
    setSpecialty(s.specialty || '');
    setAddress(s.address || '');
    setNotes(s.notes || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    await saveSupplier({
      id: editingId || undefined,
      name,
      contactPerson: contactPerson || undefined,
      phone,
      email: email || undefined,
      specialty: specialty || undefined,
      address: address || undefined,
      notes: notes || undefined,
    });
    resetForm();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">
            {isAr ? 'سجل الموردين والموزعين' : 'Suppliers & Vendors Registry'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isAr
              ? 'سجل بيانات الموردين هنا لربط كل بند منتج في الحاسبة بالمورد المحدد له.'
              : 'Register hardware & cabling suppliers here so every priced BOQ item links to its exact supplier.'}
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'بحث باسم المورد أو التخصص...' : 'Search supplier...'}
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
                ? 'تعديل بيانات المورد'
                : 'Edit Supplier'
              : isAr
              ? 'إضافة مورد جديد'
              : 'Add New Supplier'}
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
              {isAr ? 'اسم المورد / الشركة *' : 'Supplier / Company Name *'}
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
              {isAr ? 'هاتف المورد *' : 'Phone *'}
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
              {isAr ? 'اسم مسؤول المبيعات' : 'Sales Representative'}
            </label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'التخصص (كاميرات / كابلات / BMS)' : 'Specialty'}
            </label>
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder={isAr ? 'Hikvision / Dahua / شبكات' : 'CCTV / Cabling / BMS'}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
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
              {isAr ? 'العنوان / المخزن' : 'Address / Warehouse'}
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
              {isAr ? 'ملاحظات التعامل والضمان' : 'Notes & Terms'}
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
                ? 'حفظ تعديل المورد'
                : 'Update Supplier'
              : isAr
              ? 'إضافة المورد'
              : 'Save Supplier'}
          </span>
        </button>
      </form>

      {filtered.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500">
          {isAr ? 'لا يوجد موردون مسجلون حتى الآن.' : 'No suppliers registered yet.'}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((s) => {
            const wa = formatWhatsAppPhone(s.phone);
            return (
              <div
                key={s.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-sm">
                    {s.name}{' '}
                    {s.specialty && (
                      <span className="text-xs font-normal text-[#00B4D8]">· {s.specialty}</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-300 font-tech">
                    {s.phone}
                    {s.contactPerson ? ` · ${s.contactPerson}` : ''}
                    {s.address ? ` · ${s.address}` : ''}
                  </div>
                  {s.notes && <div className="text-[11px] text-slate-500">{s.notes}</div>}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${s.phone}`}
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
                    onClick={() => handleEdit(s)}
                    title={isAr ? 'تعديل' : 'Edit'}
                    className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSupplier(s.id)}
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
