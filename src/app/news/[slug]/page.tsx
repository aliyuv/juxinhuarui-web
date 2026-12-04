/**
 * 新闻动态详情页（/news/[slug]）
 */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar } from 'lucide-react';
import { newsService } from '@/services/news.service';

export const dynamic = 'force-dynamic';

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await newsService.getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const paragraphs = article.content.split('\n').filter((p) => p.trim().length > 0);

  return (
    <article className="bg-rice-paper py-12 lg:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted hover:text-brand-red mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回新闻中心</span>
        </Link>

        <div className="rounded-2xl border border-brand-ink/10 bg-white p-6 sm:p-10 shadow-card">
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded bg-brand-red/10 px-2.5 py-1 font-semibold text-brand-red">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-brand-muted">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(article.publishedAt).toLocaleDateString('zh-CN')}
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold leading-snug text-brand-ink sm:text-4xl">
            {article.title}
          </h1>

          <div className="mt-6 overflow-hidden rounded-xl">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full max-h-96 object-cover"
            />
          </div>

          <div className="mt-8 space-y-5 text-base leading-relaxed text-brand-ink/85">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
