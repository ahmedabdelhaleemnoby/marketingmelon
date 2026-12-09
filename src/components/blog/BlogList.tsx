'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Calendar, Clock } from 'lucide-react';
import type { BlogPost, Locale } from '@/types/content';
import { mediaUrl } from '@/lib/portfolio';

export function BlogList({
  posts,
  locale,
}: {
  posts: BlogPost[];
  locale: Locale;
}) {
  const ar = locale === 'ar';
  const [activeCategory, setActiveCategory] = useState('all');

  const published = posts
    .filter((p) => p.published !== false)
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const categories = [...new Set(published.map((p) => p.category).filter(Boolean))];
  const filtered =
    activeCategory === 'all'
      ? published
      : published.filter((p) => p.category === activeCategory);

  return (
    <div>
      {categories.length > 1 && (
        <div className="portfolio-toolbar">
          <div
            className="portfolio-tabs"
            role="group"
            aria-label={ar ? 'تصفية المقالات' : 'Filter articles'}
          >
            <button
              aria-pressed={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
            >
              {ar ? 'الكل' : 'All'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="portfolio-empty">
          <h3>{ar ? 'مقالات جديدة قريباً' : 'New articles coming soon'}</h3>
          <p>
            {ar
              ? 'نعمل حالياً على نشر مقالات وأفكار جديدة في التسويق والإنتاج الإبداعي.'
              : 'We are preparing fresh insights on creative strategy, production, and performance.'}
          </p>
        </div>
      ) : (
        <div className="blog-grid">
          {filtered.map((post) => {
            const cover = mediaUrl(post.coverImage);
            return (
              <article key={post.slug} className="blog-card">
                <Link href={`/${locale}/blog/${post.slug}`} className="blog-card-media">
                  {cover ? (
                    <Image
                      unoptimized={
                        cover.startsWith('https:') || cover.startsWith('/uploads/')
                      }
                      src={cover}
                      alt={post.title}
                      fill
                      sizes="(max-width: 800px) 100vw, 50vw"
                      className="project-cover"
                    />
                  ) : (
                    <div className="project-placeholder">{post.category}</div>
                  )}
                </Link>

                <div className="blog-card-body">
                  <div className="blog-meta">
                    <span className="blog-cat">{post.category}</span>
                    <span>
                      <Calendar size={13} />
                      {post.publishedAt}
                    </span>
                    {post.readTime && (
                      <span>
                        <Clock size={13} />
                        {post.readTime}
                      </span>
                    )}
                  </div>

                  <Link href={`/${locale}/blog/${post.slug}`}>
                    <h2>{post.title}</h2>
                  </Link>
                  <p>{post.excerpt}</p>

                  <Link href={`/${locale}/blog/${post.slug}`} className="text-link">
                    <span>{ar ? 'اقرأ المقال' : 'Read article'}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
