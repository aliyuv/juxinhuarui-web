/**
 * 首页模块五：全国合作伙伴墙 + 客户与食客口碑 + 最新动态入口
 */
import Link from 'next/link';
import type { NewsArticle } from '@prisma/client';
import { ArrowRight, Quote, Star } from 'lucide-react';
import type { TestimonialItem } from '@/services/setting.service';
import { SectionHeader } from '@/components/shared/SectionHeader';

interface PartnersAndTestimonialsProps {
  latestNews: NewsArticle[];
  partnersWallImage: string;
  testimonials: TestimonialItem[];
}

export function PartnersAndTestimonials({
  latestNews,
  partnersWallImage,
  testimonials,
}: PartnersAndTestimonialsProps) {
  return (
    <section className="bg-rice-paper py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
        {/* 合作伙伴墙 */}
        <div>
          <SectionHeader
            eyebrow="TRUSTED BY BRANDS"
            title="携手全国知名餐饮伙伴"
            description="持续为连锁火锅、串串香、冒菜及干锅品牌提供稳定可靠的底料定制与食材配套服务（排名不分先后）。"
          />
          <div className="mt-10 overflow-hidden rounded-2xl border border-brand-ink/10 bg-white p-4 sm:p-6 shadow-card">
            <img
              src={partnersWallImage}
              alt="聚鑫华睿部分合作伙伴"
              loading="lazy"
              className="w-full h-auto rounded-lg object-contain"
            />
          </div>
        </div>

        {/* 真实口碑 */}
        <div>
          <SectionHeader
            eyebrow="CLIENT & DINER REVIEWS"
            title="深受 50万+ 客户与食客的信赖"
            description="4.9 分综合好评，来自餐饮合作伙伴与门店真实食客的长期复购认可。"
          />
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-brand-red/10 px-2.5 py-1 text-[11px] font-semibold text-brand-red">
                      {item.role}
                    </span>
                    <div className="flex text-brand-gold">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <Quote className="mt-4 h-6 w-6 text-brand-gold/40" />
                  <p className="mt-2 text-sm leading-relaxed text-brand-ink/85">{item.quote}</p>
                </div>
                <div className="mt-5 border-t border-brand-ink/10 pt-4">
                  <div className="font-display text-base font-bold text-brand-ink">{item.name}</div>
                  <div className="text-xs text-brand-muted">{item.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 最新动态预览 */}
        <div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeader
              eyebrow="NEWS & INSIGHTS"
              title="行业洞察与品牌动态"
              align="left"
            />
            <Link
              href="/news"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:text-brand-redDark"
            >
              <span>进入新闻中心</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {latestNews.map((article) => (
              <Link
                key={article.id}
                href={`/news/${article.slug}`}
                className="group overflow-hidden rounded-xl border border-brand-ink/10 bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
              >
                <div className="h-44 overflow-hidden bg-brand-cream">
                  <img
                    src={article.coverImage}
                    alt={article.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-semibold text-brand-red">
                    {article.category}
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-brand-ink line-clamp-2 group-hover:text-brand-red transition-colors">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-brand-muted line-clamp-2">
                    {article.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
