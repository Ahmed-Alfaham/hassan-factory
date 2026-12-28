import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import { GalleryCategory, GalleryItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface PortfolioGalleryProps {
  items: GalleryItem[];
  isOwner: boolean;
  onOpenAddModal: () => void;
  onDeleteItem: (id: string) => void;
}

type FilterOption = 'الكل' | GalleryCategory;
const FILTER_OPTIONS: FilterOption[] = ['الكل', 'شبابيك', 'أبواب', 'PVC', 'زجاج'];

export function PortfolioGallery({
  items,
  isOwner,
  onOpenAddModal,
  onDeleteItem,
}: PortfolioGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('الكل');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'الكل') return items;
    return items.filter((item) => item.category === activeFilter);
  }, [items, activeFilter]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return (prev + 1) % filteredItems.length;
    });
  }, [filteredItems.length]);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return (prev - 1 + filteredItems.length) % filteredItems.length;
    });
  }, [filteredItems.length]);

  // Reset lightbox safely when filtered list changes
  useEffect(() => {
    if (lightboxIndex !== null && lightboxIndex >= filteredItems.length) {
      setLightboxIndex(null);
    }
  }, [filteredItems.length, lightboxIndex]);

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showNext();
      if (e.key === 'ArrowRight') showPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, closeLightbox, showNext, showPrev]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] : null;

  return (
    <section id="gallery" className="bg-white dark:bg-[#13161A] py-14 sm:py-20 transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#3A6B8C] dark:text-[#7BB2D9]">معرض الأعمال</p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2E3238] dark:text-[#F1F5F9]">
              نماذج مختارة من مشاريعنا المنفذة
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Functional Segmented Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-1 rounded-xl bg-[#EAF1F6] p-1 border border-[#2E3238]/8 dark:bg-[#1C2128] dark:border-white/10"
              role="tablist"
              aria-label="تصنيف الأعمال"
            >
              {FILTER_OPTIONS.map((category) => {
                const active = activeFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(category)}
                    className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-all duration-150 whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#2E3238] shadow-xs dark:bg-[#2C3542] dark:text-white'
                        : 'text-[#3A3D42]/80 hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {isOwner && (
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 rounded-lg steel-gradient-btn px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all whitespace-nowrap shrink-0"
              >
                <ImagePlus className="h-4 w-4" />
                <span>إضافة صورة</span>
              </button>
            )}
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#2E3238]/20 bg-[#F4F8FB] dark:border-white/15 dark:bg-[#1C2128] p-12 text-center">
            <p className="text-base font-bold text-[#2E3238] dark:text-[#F1F5F9]">
              لا توجد صور ضمن قسم «{activeFilter}» حالياً
            </p>
            <p className="mt-1 text-sm text-[#3A3D42]/75 dark:text-[#94A3B8]">
              يمكنك استعراض باقي الأقسام من التبويبات أعلاه.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => (
              <article
                key={item.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#2E3238]/10 bg-[#F4F8FB]/55 dark:border-white/10 dark:bg-[#1C2128] transition-all duration-200 hover:border-[#3A6B8C]/35 dark:hover:border-[#7BB2D9]/45 hover:shadow-lg hover:shadow-[#2E3238]/8 dark:hover:shadow-black/35"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAF1F6] dark:bg-[#232932] text-right focus-visible:outline-offset-[-2px]"
                  aria-label={`تكبير صورة ${item.title}`}
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    fallbackTitle={item.title}
                  />
                  <div className="absolute inset-0 bg-[#2E3238]/0 transition-colors duration-200 group-hover:bg-[#2E3238]/25 flex items-center justify-center">
                    <span className="opacity-0 scale-95 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#2E3238] shadow-md">
                      <ZoomIn className="h-5 w-5" />
                    </span>
                  </div>
                </button>

                {/* Owner Delete Control — strictly hidden in Read-Only customer mode */}
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-lg bg-red-600/95 px-2.5 py-1.5 text-xs font-bold text-white shadow-md hover:bg-red-700 transition-colors"
                    aria-label={`حذف ${item.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>حذف</span>
                  </button>
                )}

                <div className="p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-xs text-[#3A6B8C] dark:text-[#7BB2D9] font-semibold">
                    <span>{item.category}</span>
                    {item.specs && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#3A3D42]/75 dark:text-[#94A3B8] font-medium truncate">
                          {item.specs}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-[var(--font-display)] text-base sm:text-lg font-bold text-[#2E3238] dark:text-[#F1F5F9]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#3A3D42]/80 dark:text-[#B6C0CC] line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Full-Screen Lightbox */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#181B1F]/95 backdrop-blur-md p-4 sm:p-6"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-sm font-medium text-white/80 tabular-nums">
              <span>{lightboxIndex + 1}</span>
              <span className="mx-1.5">/</span>
              <span>{filteredItems.length}</span>
              <span className="mx-2 text-white/40">·</span>
              <span>{activeLightboxItem.category}</span>
            </div>

            <button
              type="button"
              onClick={closeLightbox}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-3.5 py-2 text-sm font-bold text-white hover:bg-white/22 transition-colors"
              aria-label="إغلاق العرض المكبر"
            >
              <span>إغلاق</span>
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Center Image + Next/Prev Arrows */}
          <div
            className="relative flex flex-1 items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {filteredItems.length > 1 && (
              <button
                type="button"
                onClick={showPrev}
                className="absolute right-1 sm:right-4 z-10 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm hover:bg-white/28 transition-colors"
                aria-label="الصورة السابقة"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            <div className="max-h-full max-w-5xl w-full flex items-center justify-center overflow-hidden rounded-xl">
              <ResilientImage
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.title}
                className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                fallbackTitle={activeLightboxItem.title}
              />
            </div>

            {filteredItems.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                className="absolute left-1 sm:left-4 z-10 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm hover:bg-white/28 transition-colors"
                aria-label="الصورة التالية"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
          </div>

          {/* Caption */}
          <div
            className="mx-auto max-w-2xl text-center text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-[var(--font-display)] text-lg sm:text-xl font-bold">
              {activeLightboxItem.title}
            </h3>
            <p className="mt-1 text-sm text-white/75">
              {activeLightboxItem.description}
            </p>
            {activeLightboxItem.specs && (
              <p className="mt-1 text-xs text-[#9BC6E4]">
                {activeLightboxItem.specs}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
