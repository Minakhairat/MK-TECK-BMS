import React, { useState } from 'react';
import { Pencil, Trash2, Plus, Upload, ImagePlus, Eye, EyeOff } from 'lucide-react';
import { Language, PortfolioItem, SystemCategory } from '../../types';
import { savePortfolioItem, deletePortfolioItem } from '../../services/mkTeckService';
import { compressImageToDataUrl } from '../../utils/imageCompress';

interface AdminPortfolioTabProps {
  lang: Language;
  portfolioItems: PortfolioItem[];
}

export const AdminPortfolioTab: React.FC<AdminPortfolioTabProps> = ({ lang, portfolioItems }) => {
  const isAr = lang === 'ar';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [locationAr, setLocationAr] = useState('');
  const [locationEn, setLocationEn] = useState('');
  const [systemCategory, setSystemCategory] = useState<SystemCategory>('full_low_current');
  const [completionDate, setCompletionDate] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitleAr('');
    setTitleEn('');
    setLocationAr('');
    setLocationEn('');
    setSystemCategory('full_low_current');
    setCompletionDate('');
    setDescriptionAr('');
    setDescriptionEn('');
    setImages([]);
    setImageUrlInput('');
    setIsPublished(true);
    setUploadError(null);
  };

  const handleEdit = (item: PortfolioItem) => {
    setEditingId(item.id);
    setTitleAr(item.titleAr);
    setTitleEn(item.titleEn);
    setLocationAr(item.locationAr || '');
    setLocationEn(item.locationEn || '');
    setSystemCategory(item.systemCategory);
    setCompletionDate(item.completionDate || '');
    setDescriptionAr(item.descriptionAr);
    setDescriptionEn(item.descriptionEn);
    setImages(item.images || []);
    setIsPublished(item.isPublished);
    setUploadError(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError(null);

    const remainingSlots = Math.max(0, 4 - images.length);
    const selectedFiles = Array.from(files).slice(0, remainingSlots);
    if (remainingSlots === 0) {
      setUploadError(
        isAr ? 'الحد الأقصى 4 صور لكل مشروع في سابقة الأعمال.' : 'Maximum 4 images per project.'
      );
      return;
    }

    const compressedList: string[] = [];
    for (const file of selectedFiles) {
      try {
        const dataUrl = await compressImageToDataUrl(file);
        compressedList.push(dataUrl);
      } catch (err) {
        setUploadError(
          err instanceof Error
            ? err.message
            : isAr
            ? 'تعذر ضغط إحدى الصور، اختر صورة أصغر.'
            : 'Could not compress image.'
        );
      }
    }

    if (compressedList.length > 0) {
      setImages((prev) => [...prev, ...compressedList].slice(0, 4));
    }
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= 4) {
      setUploadError(isAr ? 'الحد الأقصى 4 صور لكل مشروع.' : 'Maximum 4 images per project.');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    setUploadError(null);
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim() || !descriptionAr.trim()) return;
    setSaving(true);
    try {
      const existing = editingId ? portfolioItems.find((p) => p.id === editingId) : null;
      await savePortfolioItem({
        id: editingId || `port_${Date.now()}`,
        titleAr,
        titleEn: titleEn.trim() || titleAr,
        locationAr: locationAr || undefined,
        locationEn: locationEn || locationAr || undefined,
        systemCategory,
        completionDate: completionDate || undefined,
        descriptionAr,
        descriptionEn: descriptionEn.trim() || descriptionAr,
        images,
        isPublished,
        createdAt: existing?.createdAt,
      });
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold">
          {isAr ? 'إدارة سابقة الأعمال (صور ووصف المشاريع)' : 'Portfolio Showcase Manager'}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {isAr
            ? 'أضف صور ووصف المشاريع المنفذة لتظهر مباشرة في قسم سابقة الأعمال على الموقع.'
            : 'Upload site photography and engineering descriptions to publish on the public Portfolio section.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-xl bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 space-y-4"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold">
            {editingId
              ? isAr
                ? 'تعديل مشروع في سابقة الأعمال'
                : 'Edit Portfolio Entry'
              : isAr
              ? 'إضافة مشروع جديد لسابقة الأعمال'
              : 'Add New Portfolio Project'}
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
              {isAr ? 'عنوان المشروع (عربي) *' : 'Title (AR) *'}
            </label>
            <input
              type="text"
              required
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder={isAr ? 'تجهيز كاميرات وإنتركم برج النخيل' : 'Project Title AR'}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'عنوان المشروع (إنجليزي)' : 'Title (EN)'}
            </label>
            <input
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'نوع المنظومة' : 'System Category'}
            </label>
            <select
              value={systemCategory}
              onChange={(e) => setSystemCategory(e.target.value as SystemCategory)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            >
              <option value="full_low_current">{isAr ? 'تيار خفيف متكامل' : 'Full Low-Current'}</option>
              <option value="cctv">{isAr ? 'كاميرات مراقبة' : 'CCTV'}</option>
              <option value="intercom">{isAr ? 'إنتركم ودخول ذكي' : 'Intercom & Access'}</option>
              <option value="bms">BMS</option>
              <option value="smart_software">{isAr ? 'منصة برمجية للمبنى' : 'Building Software'}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'الموقع / المنطقة (عربي)' : 'Location (AR)'}
            </label>
            <input
              type="text"
              value={locationAr}
              onChange={(e) => setLocationAr(e.target.value)}
              placeholder={isAr ? 'التجمع الخامس / مدينة نصر' : 'New Cairo'}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'تاريخ التنفيذ' : 'Completion Date'}
            </label>
            <input
              type="text"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              placeholder="2026-10"
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600 font-tech"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="accent-[#00B4D8] w-4 h-4"
              />
              <span>{isAr ? 'نشر في الموقع العام فوراً' : 'Publish on Public Website'}</span>
            </label>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'وصف الأعمال المنفذة (عربي) *' : 'Work Description (AR) *'}
            </label>
            <textarea
              rows={3}
              required
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              placeholder={
                isAr
                  ? 'اشرح الأعمال المنفذة: عدد الكاميرات، كابلات الفايبر، وحدات الإنتركم، وبرمجة لوحة BMS...'
                  : 'Describe deployed hardware, cabling, and commissioning scope...'
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold mb-1">
              {isAr ? 'وصف الأعمال (إنجليزي - اختياري)' : 'Work Description (EN)'}
            </label>
            <textarea
              rows={2}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-300 dark:border-slate-600"
            />
          </div>
        </div>

        {/* Image Upload & URL Controls */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#0B1D2E] border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold">
              {isAr ? `صور المشروع (${images.length}/4)` : `Project Photos (${images.length}/4)`}
            </span>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102A43] text-white text-xs font-bold cursor-pointer hover:opacity-90">
              <Upload className="w-3.5 h-3.5 text-[#00B4D8]" />
              <span>{isAr ? 'رفع صور من الجهاز' : 'Upload Photos'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder={isAr ? 'أو أضف رابط صورة مباشر (https://...)' : 'Or paste image URL'}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 font-tech"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="px-3 py-1.5 rounded-lg bg-[#00B4D8]/20 text-[#102A43] dark:text-[#00B4D8] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة رابط' : 'Add URL'}</span>
            </button>
          </div>

          {uploadError && <p className="text-xs text-red-600 font-semibold">{uploadError}</p>}

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100"
                >
                  <img
                    src={img}
                    alt={`Preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label="Remove photo"
                    className="absolute top-1.5 end-1.5 p-1 rounded bg-red-600 text-white text-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-bold text-xs rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>
            {editingId
              ? isAr
                ? 'حفظ تعديل سابقة الأعمال'
                : 'Update Portfolio Item'
              : isAr
              ? 'إضافة ونشر في سابقة الأعمال'
              : 'Save Portfolio Item'}
          </span>
        </button>
      </form>

      {portfolioItems.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500">
          {isAr ? 'لم يتم إضافة أي أعمال بعد.' : 'No portfolio projects added yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {portfolioItems.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex gap-3 items-start justify-between"
            >
              <div className="flex gap-3 min-w-0">
                {item.images?.[0] && (
                  <img
                    src={item.images[0]}
                    alt={item.titleAr}
                    className="w-20 h-16 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                )}
                <div className="min-w-0 space-y-1">
                  <div className="font-bold text-sm truncate">
                    {isAr ? item.titleAr : item.titleEn}
                  </div>
                  <div className="text-[11px] font-tech text-[#00B4D8]">
                    {item.systemCategory} · {item.images?.length || 0}{' '}
                    {isAr ? 'صور' : 'photos'}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-300 line-clamp-2">
                    {isAr ? item.descriptionAr : item.descriptionEn}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => savePortfolioItem({ ...item, isPublished: !item.isPublished })}
                  title={item.isPublished ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'نشر' : 'Publish'}
                  className="p-1.5 rounded bg-[#F1F5F9] dark:bg-[#102A43] border border-slate-300 dark:border-slate-600 cursor-pointer"
                >
                  {item.isPublished ? (
                    <Eye className="w-4 h-4 text-[#00B4D8]" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  title={isAr ? 'تعديل' : 'Edit'}
                  className="p-1.5 text-[#00B4D8] hover:bg-[#00B4D8]/10 rounded cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deletePortfolioItem(item.id)}
                  title={isAr ? 'حذف' : 'Delete'}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
