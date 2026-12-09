import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Calendar, Clock, User } from 'lucide-react';
import { getDynamicContent } from '@/data/store';
import { PageHeader } from '@/components/layout/PageHeader';
import { BlogArticleBody } from '@/components/blog/BlogArticleBody';
import { ProjectGallery } from '@/components/work/ProjectGallery';
import { CtaBanner } from '@/components/home/CtaBanner';
import { mediaUrl } from '@/lib/portfolio';
import type { Locale } from '@/types/content';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = (getDynamicContent()[locale === 'ar' ? 'ar' : 'en'].blogs || []).find(
    (b) => b.slug === slug && b.published !== false
  );
  return {
    title: post ? `${post.title} | Marketing Melon` : 'Article not found',
    description: post?.excerpt,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale: Locale = raw === 'ar' ? 'ar' : 'en';
  const ar = locale === 'ar';

  const posts = (getDynamicContent()[locale].blogs || [])
    .filter((b) => b.published !== false)
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const index = posts.findIndex((b) => b.slug === slug);
  if (index < 0) notFound();

  const post = posts[index];
  const next = posts.length > 1 ? posts[(index + 1) % posts.length] : undefined;
  const cover = mediaUrl(post.coverImage);
  const gallery = (post.galleryItems || []).filter((g) => g.image || g.video);

  return (
    <>
      <PageHeader
        locale={locale}
        parent={{ label: ar ? 'المدونة' : 'Blog', href: `/${locale}/blog` }}
        crumb={post.category}
        title={post.title}
      >
        <div className="blog-article-meta">
          <span>
            <User size={15} />
            {post.author}
          </span>
          <span>
            <Calendar size={15} />
            {post.publishedAt}
          </span>
          {post.readTime && (
            <span>
              <Clock size={15} />
              {post.readTime}
            </span>
          )}
        </div>
        {post.excerpt && <p>{post.excerpt}</p>}
      </PageHeader>

      <article className="agency-shell blog-article">
        {cover && (
          <div className="blog-cover">
            <Image
              unoptimized={
                cover.startsWith('https:') || cover.startsWith('/uploads/')
              }
              src={cover}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1320px) 100vw, 1320px"
              className="object-cover"
            />
          </div>
        )}

        <BlogArticleBody content={post.content} />

        {post.tags.length > 0 && (
          <div className="project-tags mt-10">
            {post.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}

        {gallery.length > 0 && (
          <div className="mt-12">
            <ProjectGallery
              gallery={gallery}
              projectTitle={post.title}
              locale={locale}
            />
          </div>
        )}

        {next && (
          <Link className="project-next" href={`/${locale}/blog/${next.slug}`}>
            <span>{ar ? 'المقال التالي' : 'Next article'}</span>
            <strong>{next.title}</strong>
            <ArrowUpRight size={28} aria-hidden="true" />
          </Link>
        )}
      </article>

      <CtaBanner locale={locale} />
    </>
  );
}
