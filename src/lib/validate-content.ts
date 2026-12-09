import type { siteContent } from '@/data/content';
import { mediaUrl, disciplines } from './portfolio';

function validateGalleryItems(items: unknown): boolean {
  if (!Array.isArray(items)) return false;
  return items.every((g) => {
    if (!g || typeof g !== 'object') return false;
    const item = g as { title?: unknown; caption?: unknown; image?: unknown; video?: unknown };
    if (typeof item.title !== 'string' || typeof item.caption !== 'string') return false;
    if (item.image && (typeof item.image !== 'string' || !mediaUrl(item.image))) return false;
    if (item.video && (typeof item.video !== 'string' || !mediaUrl(item.video))) return false;
    return true;
  });
}

export function validateContent(value: unknown): value is typeof siteContent {
  if (!value || typeof value !== 'object') return false;
  for (const locale of ['en', 'ar']) {
    const data = (value as Record<string, unknown>)[locale] as typeof siteContent.en | undefined;
    if (
      !data ||
      !data.hero ||
      typeof data.hero.subtitle !== 'string' ||
      typeof data.hero.tagline !== 'string' ||
      !data.workSection ||
      !data.servicesSection ||
      !Array.isArray(data.services) ||
      !Array.isArray(data.projects) ||
      data.projects.length > 200
    ) {
      return false;
    }

    const slugs = new Set<string>();
    for (const p of data.projects) {
      if (!p || typeof p.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug)) return false;
      slugs.add(p.slug);
      if (![p.title, p.client, p.summary, p.fullStory, p.category, p.year].every(x => typeof x === 'string') || !Array.isArray(p.verifiedScope) || !p.verifiedScope.every(x => typeof x === 'string') || !Array.isArray(p.tags)) return false;
      if (!['strategy', 'social', 'ads', 'production', 'web'].includes(p.categoryKey)) return false;
      if ([p.video, p.image, p.clientLogo].some(url => url && !mediaUrl(url))) return false;
      if (p.disciplines && (!Array.isArray(p.disciplines) || !p.disciplines.every(d => disciplines.some(item => item.key === d)))) return false;
      if (p.sortOrder !== undefined && (!Number.isFinite(p.sortOrder) || p.sortOrder < 0)) return false;
      if (p.galleryItems && !validateGalleryItems(p.galleryItems)) return false;
    }

    for (const s of data.services) {
      if (!s || typeof s.id !== 'string' || !/^[a-z0-9-]+$/.test(s.id) || typeof s.title !== 'string' || typeof s.fullDescription !== 'string' || typeof s.shortDescription !== 'string' || !Array.isArray(s.scope) || !s.scope.every(x => typeof x === 'string') || (s.image && !mediaUrl(s.image))) return false;
    }

    if (data.clients !== undefined) {
      if (!Array.isArray(data.clients) || data.clients.length > 500) return false;
      const clientIds = new Set<string>();
      for (const c of data.clients) {
        if (!c || typeof c.id !== 'string' || !/^[a-z0-9-]+$/.test(c.id) || clientIds.has(c.id)) return false;
        clientIds.add(c.id);
        if (typeof c.name !== 'string') return false;
        if (c.subtitle !== undefined && typeof c.subtitle !== 'string') return false;
        if (c.logo && !mediaUrl(c.logo)) return false;
        if (c.website && !mediaUrl(c.website)) return false;
        if (!Array.isArray(c.images)) return false;
        for (const img of c.images) {
          if (!img || typeof img.url !== 'string' || !mediaUrl(img.url)) return false;
          if (img.caption !== undefined && typeof img.caption !== 'string') return false;
        }
        if (c.sortOrder !== undefined && (!Number.isFinite(c.sortOrder) || c.sortOrder < 0)) return false;
      }
    }

    if (data.blogs !== undefined) {
      if (!Array.isArray(data.blogs) || data.blogs.length > 500) return false;
      const blogSlugs = new Set<string>();
      for (const b of data.blogs) {
        if (!b || typeof b.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(b.slug) || blogSlugs.has(b.slug)) return false;
        blogSlugs.add(b.slug);
        if (![b.title, b.excerpt, b.content, b.author, b.category, b.publishedAt].every(x => typeof x === 'string')) return false;
        if (!Array.isArray(b.tags) || !b.tags.every(t => typeof t === 'string')) return false;
        if (b.coverImage && !mediaUrl(b.coverImage)) return false;
        if (b.readTime !== undefined && typeof b.readTime !== 'string') return false;
        if (b.galleryItems && !validateGalleryItems(b.galleryItems)) return false;
      }
    }
  }
  return true;
}
