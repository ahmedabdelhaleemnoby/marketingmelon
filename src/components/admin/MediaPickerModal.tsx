'use client';

import React, { useEffect, useState } from 'react';
import { X, Check, Film, Image as ImageIcon, RefreshCw } from 'lucide-react';
import type { Locale } from '@/types/content';

export interface AdminMediaFile {
  url: string;
  name: string;
  folder: 'images' | 'uploads';
  size: number;
  updatedAt: string;
}

interface MediaPickerModalProps {
  open: boolean;
  locale: Locale;
  accept?: 'image' | 'video' | 'all';
  multiple?: boolean;
  onClose: () => void;
  onSelect: (urls: string[]) => void;
}

function isVideoUrl(url: string) {
  return /\.(mp4|webm)$/i.test(url);
}

export function MediaPickerModal({
  open,
  locale,
  accept = 'all',
  multiple = false,
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const [items, setItems] = useState<AdminMediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const ar = locale === 'ar';

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/media');
      if (res.ok) {
        const data = await res.json();
        setItems(data.media || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/admin/media')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.media) setItems(data.media);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open]);

  const handleClose = () => {
    setSelected([]);
    onClose();
  };

  if (!open) return null;

  const filtered = items.filter((item) => {
    const vid = isVideoUrl(item.url);
    if (accept === 'image') return !vid;
    if (accept === 'video') return vid;
    return true;
  });

  const toggle = (url: string) => {
    if (!multiple) {
      onSelect([url]);
      handleClose();
      return;
    }
    setSelected((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
      dir={ar ? 'rtl' : 'ltr'}
    >
      <div
        className="w-full max-w-4xl max-h-[85vh] bg-white rounded-3xl border border-[#EBE8DE] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EBE8DE] flex items-center justify-between bg-[#FAF9F5]">
          <div>
            <h3 className="text-lg font-black text-[#14171A]">
              {ar ? 'اختيار من مكتبة الوسائط' : 'Choose from Media Library'}
            </h3>
            <p className="text-xs text-[#586069]">
              {multiple
                ? ar
                  ? 'اختر صورة أو أكثر ثم اضغط إضافة'
                  : 'Select one or more files, then click Add Selected'
                : ar
                ? 'اضغط على أي ملف لاختياره'
                : 'Click any file to select it'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void load()}
              className="p-2 rounded-xl border border-[#EBE8DE] bg-white hover:bg-[#FAF8EF] text-[#14171A]"
              title={ar ? 'تحديث' : 'Refresh'}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="p-2 rounded-xl bg-[#14171A] text-white hover:bg-[#FF3B53]"
              aria-label={ar ? 'إغلاق' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="py-16 text-center text-sm text-[#586069]">
              {ar ? 'جارٍ تحميل الملفات...' : 'Loading media library...'}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#586069]">
              {ar ? 'لا توجد ملفات مطابقة في المكتبة بعد.' : 'No matching files in the library yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((item) => {
                const isVid = isVideoUrl(item.url);
                const isSel = selected.includes(item.url);
                return (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => toggle(item.url)}
                    className={`group relative text-left p-2.5 rounded-2xl border transition-all bg-[#FAF9F5] ${
                      isSel
                        ? 'border-[#FF3B53] ring-2 ring-[#FF3B53]/30'
                        : 'border-[#EBE8DE] hover:border-[#14171A]'
                    }`}
                  >
                    <div className="relative h-28 w-full rounded-xl bg-white border border-[#EBE8DE] flex items-center justify-center overflow-hidden">
                      {isVid ? (
                        <div className="flex flex-col items-center gap-1 text-[#586069]">
                          <Film className="w-8 h-8 text-[#FF3B53]" />
                          <span className="text-[10px] font-bold uppercase">VIDEO</span>
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.url}
                          alt={item.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      )}
                      {isSel && (
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#FF3B53] text-white flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      {isVid ? (
                        <Film className="w-3 h-3 text-[#FF3B53] shrink-0" />
                      ) : (
                        <ImageIcon className="w-3 h-3 text-[#1E6B27] shrink-0" />
                      )}
                      <span className="text-[11px] font-semibold text-[#14171A] truncate">
                        {item.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {multiple && (
          <div className="px-6 py-4 border-t border-[#EBE8DE] bg-[#FAF9F5] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#586069]">
              {ar ? `تم تحديد ${selected.length} ملف` : `${selected.length} selected`}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl border border-[#EBE8DE] bg-white text-xs font-bold text-[#14171A]"
              >
                {ar ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={selected.length === 0}
                onClick={() => {
                  onSelect(selected);
                  handleClose();
                }}
                className="px-5 py-2 rounded-xl bg-[#FF3B53] text-white text-xs font-bold disabled:opacity-40"
              >
                {ar ? 'إضافة المحدد' : 'Add Selected'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
