/**
 * 新闻动态列表页（/news）
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar } from 'lucide-react';
import { newsService } from '@/services/news.service';
import { SectionHeader } from '@/components/shared/SectionHeader';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '新闻中心与行业洞察',
  description: '了解四川聚鑫华睿火锅底料供应链技术、酶解牛油工艺解析以及俏八妹第三代地摊火锅最新品牌动态。',
};

export default async function NewsPage() {
  const articles = await newsService.listNews();

  return (
    <div className="bg-rice-paper">
      <section className="bg-ink-luxury py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="NEWS & INSIGHTS"
            title="新闻动态与供应链洞察"
            description="持续分享川渝火锅底料研发技术、餐饮连锁标准化趋势及聚鑫华睿最新品牌动态。"
            theme="dark"
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-brand-ink/10 bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className="h-56 overflow-hidden bg-brand-cream">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-brand-red/10 px-2.5 py-0.5 font-semibold text-brand-red">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-brand-muted">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(article.publishedAt).toLocaleDateString('zh-CN')}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-xl font-bold text-brand-ink group-hover:text-brand-red transition-colors">
                  {article.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted flex-1">
                  {article.summary}
                </p>
                <span className="mt-4 text-xs font-semibold text-brand-red">阅读全文 →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
