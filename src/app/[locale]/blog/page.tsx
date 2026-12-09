import type { Metadata } from 'next';
import { getDynamicContent } from '@/data/store';
import { PageHeader } from '@/components/layout/PageHeader';
import { BlogList } from '@/components/blog/BlogList';
import { CtaBanner } from '@/components/home/CtaBanner';
import type { Locale } from '@/types/content';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const ar = (await params).locale === 'ar';
  return ar
    ? {
        title: 'المدونة والمقالات | Marketing Melon',
        description:
          'أفكار، استراتيجيات تسويق رقمي، وقصص إنتاج مرئي من فريق ماركتنج ميلون.',
      }
    : {
        title: 'Blog & Insights | Marketing Melon',
        description:
          'Insights on creative strategy, video production, and digital performance from Marketing Melon.',
      };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale: Locale = (await params).locale === 'ar' ? 'ar' : 'en';
  const ar = locale === 'ar';
  const blogs = getDynamicContent()[locale].blogs || [];

  return (
    <>
      <PageHeader
        locale={locale}
        crumb={ar ? 'المدونة' : 'Blog'}
        title={
          ar
            ? 'أفكار ورؤى تصنع الفارق'
            : 'Ideas, insights, and stories worth reading'
        }
      >
        <p>
          {ar
            ? 'مقالات وتجارب عملية في الاستراتيجية الإبداعية، الإنتاج المرئي، والتسويق الرقمي.'
            : 'Practical perspectives on creative direction, video production, and performance marketing across Egypt & Saudi Arabia.'}
        </p>
      </PageHeader>

      <section className="agency-shell portfolio-roar">
        <BlogList posts={blogs} locale={locale} />
      </section>

      <CtaBanner locale={locale} />
    </>
  );
}
