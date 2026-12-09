'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { Locale, MediaGalleryItem } from '@/types/content';
import { mediaUrl } from '@/lib/portfolio';
import { ProjectMedia } from './ProjectMedia';

interface ProjectGalleryProps {
  gallery: MediaGalleryItem[];
  projectTitle: string;
  locale: Locale;
}

export function ProjectGallery({
  gallery,
  projectTitle,
  locale,
}: ProjectGalleryProps) {
  const ar = locale === 'ar';
  const imageItems = gallery.filter((g) => g.image && !g.video);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + (ar ? -1 : 1) + imageItems.length) % imageItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i + (ar ? 1 : -1) + imageItems.length) % imageItems.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, imageItems.length, ar]);

  const activeImage =
    lightboxIdx !== null ? imageItems[lightboxIdx] : undefined;

  return (
    <section className="project-gallery">
      <h2>{ar ? 'من المشروع' : 'From the project'}</h2>
      <div className="portfolio-grid">
        {gallery.map((item, i) => {
          const imgSrc = mediaUrl(item.image);
          const hasVideo = Boolean(mediaUrl(item.video));
          const imgIndex = !hasVideo && imgSrc
            ? imageItems.findIndex((x) => x === item)
            : -1;

          return (
            <figure key={i}>
              {hasVideo ? (
                <ProjectMedia
                  image={item.image}
                  video={item.video}
                  title={item.title || projectTitle}
                  locale={locale}
                />
              ) : imgSrc ? (
                <button
                  type="button"
                  onClick={() => imgIndex >= 0 && setLightboxIdx(imgIndex)}
                  className="project-media group block w-full text-start cursor-pointer"
                  aria-label={item.title || projectTitle}
                >
                  <Image
                    unoptimized={
                      imgSrc.startsWith('https:') || imgSrc.startsWith('/uploads/')
                    }
                    src={imgSrc}
                    alt={item.title || item.caption || projectTitle}
                    fill
                    sizes="(max-width: 700px) 100vw, 50vw"
                    className="project-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <span className="absolute bottom-3 end-3 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 size={15} />
                  </span>
                </button>
              ) : null}

              {(item.title || item.caption) && (
                <figcaption>
                  {item.title && <h3>{item.title}</h3>}
                  {item.caption && <p>{item.caption}</p>}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>

      {activeImage && mediaUrl(activeImage.image) && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
          dir={ar ? 'rtl' : 'ltr'}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 end-5 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-[#FF3B53] flex items-center justify-center transition-colors"
            aria-label={ar ? 'إغلاق' : 'Close'}
          >
            <X size={20} />
          </button>

          {imageItems.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((i) =>
                  i === null ? 0 : (i - 1 + imageItems.length) % imageItems.length
                );
              }}
              className="absolute start-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/30 flex items-center justify-center"
              aria-label={ar ? 'السابق' : 'Previous'}
            >
              {ar ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
            </button>
          )}

          <div
            className="max-w-5xl max-h-[85vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mediaUrl(activeImage.image)!}
              alt={activeImage.title || projectTitle}
              className="max-h-[75vh] w-auto max-w-full object-contain rounded-2xl"
            />
            {(activeImage.title || activeImage.caption) && (
              <div className="text-center text-white space-y-1">
                {activeImage.title && (
                  <div className="text-sm font-bold">{activeImage.title}</div>
                )}
                {activeImage.caption && (
                  <div className="text-xs text-white/75">{activeImage.caption}</div>
                )}
              </div>
            )}
          </div>

          {imageItems.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((i) =>
                  i === null ? 0 : (i + 1) % imageItems.length
                );
              }}
              className="absolute end-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/30 flex items-center justify-center"
              aria-label={ar ? 'التالي' : 'Next'}
            >
              {ar ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
