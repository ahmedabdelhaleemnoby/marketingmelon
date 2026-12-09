'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import type { ClientItem, Locale } from '@/types/content';
import { mediaUrl } from '@/lib/portfolio';

interface PartnersQuoteProps {
  locale: Locale;
  clients?: ClientItem[];
}

export function PartnersQuote({ locale, clients = [] }: PartnersQuoteProps) {
  const ar = locale === 'ar';
  const visible = clients
    .filter((c) => c.published !== false)
    .toSorted((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  const [activeClient, setActiveClient] = useState<ClientItem | null>(null);
  const [imgIndex, setImgIndex] = useState(0);

  useEffect(() => {
    if (!activeClient) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveClient(null);
      if (e.key === 'ArrowRight' && activeClient.images.length > 1) {
        setImgIndex((i) => (i + 1) % activeClient.images.length);
      }
      if (e.key === 'ArrowLeft' && activeClient.images.length > 1) {
        setImgIndex(
          (i) => (i - 1 + activeClient.images.length) % activeClient.images.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeClient]);

  const openClient = (client: ClientItem) => {
    if (client.images.length === 0) return;
    setActiveClient(client);
    setImgIndex(0);
  };

  return (
    <section className="agency-partners agency-shell">
      <p>
        {ar
          ? 'كل مشروع يحمل بصمة مختلفة، وعملاؤنا شركاء في كل نجاح'
          : 'Every project carries its own flavour, and our clients are partners in every success'}
      </p>

      {visible.length > 0 ? (
        <div className="partners-grid">
          {visible.map((client) => {
            const logoSrc = mediaUrl(client.logo);
            const hasImages = client.images.length > 0;
            return (
              <button
                key={client.id}
                type="button"
                onClick={() => openClient(client)}
                disabled={!hasImages}
                className={`partner-card ${hasImages ? 'has-gallery' : ''}`}
              >
                {logoSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoSrc}
                    alt={client.name}
                    className="partner-logo"
                  />
                ) : (
                  <span className="partner-name">{client.name}</span>
                )}
                {client.subtitle && <small>{client.subtitle}</small>}
                {hasImages && (
                  <span className="partner-count">
                    <Images size={12} />
                    <span>
                      {client.images.length} {ar ? 'صور' : 'photos'}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div>
          <span>
            Al Eairy <small>RESIDENCE</small>
          </span>
          <span>trova</span>
          <span>
            BioLife <small>CLINIC</small>
          </span>
          <span>
            A26 <small>CAFÉ &amp; LOUNGE</small>
          </span>
          <span>{ar ? 'أثيل' : 'ATHEEL'}</span>
        </div>
      )}

      {/* Client Showcase Lightbox */}
      {activeClient && activeClient.images[imgIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveClient(null)}
          dir={ar ? 'rtl' : 'ltr'}
        >
          <div
            className="w-full max-w-4xl bg-[#14171A] text-white rounded-3xl border border-white/10 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 flex items-center justify-between border-b border-white/10">
              <div className="text-start">
                <h3 className="text-lg font-bold">{activeClient.name}</h3>
                {activeClient.subtitle && (
                  <p className="text-xs text-white/60">{activeClient.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveClient(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#FF3B53] flex items-center justify-center transition-colors"
                aria-label={ar ? 'إغلاق' : 'Close'}
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center h-[55vh] min-h-[300px] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeClient.images[imgIndex].url}
                alt={activeClient.images[imgIndex].caption || activeClient.name}
                className="max-h-full max-w-full object-contain rounded-xl"
              />

              {activeClient.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setImgIndex(
                        (i) =>
                          (i - 1 + activeClient.images.length) %
                          activeClient.images.length
                      )
                    }
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center"
                    aria-label={ar ? 'السابق' : 'Previous'}
                  >
                    {ar ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setImgIndex((i) => (i + 1) % activeClient.images.length)
                    }
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center"
                    aria-label={ar ? 'التالي' : 'Next'}
                  >
                    {ar ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                  </button>
                </>
              )}
            </div>

            <div className="px-6 py-4 space-y-3 border-t border-white/10">
              {activeClient.images[imgIndex].caption && (
                <p className="text-sm text-white/85 text-center">
                  {activeClient.images[imgIndex].caption}
                </p>
              )}
              {activeClient.images.length > 1 && (
                <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
                  {activeClient.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImgIndex(i)}
                      className={`h-14 w-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                        i === imgIndex
                          ? 'border-[#FF3B53] opacity-100'
                          : 'border-transparent opacity-50 hover:opacity-80'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.caption || activeClient.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
