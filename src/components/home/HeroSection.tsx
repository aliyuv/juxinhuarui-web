'use client';

/**
 * 首页模块一：沉浸式川味源头工厂首屏（HeroSection）
 * 第一核心权重聚焦「聚鑫华睿 B2B 餐饮供应链源头定制工厂」，
 * 副按钮承接次一级权重「旗下自营品牌 · 俏八妹第三代地摊火锅」。
 */
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@prisma/client';
import { motion } from 'framer-motion';
import { ArrowRight, Factory, Flame, Sparkles } from 'lucide-react';
import type { MetricItem } from '@/services/setting.service';
import { InquiryModal } from '@/components/shared/InquiryModal';

interface HeroSectionProps {
  heroProduct?: Product | null;
  metrics: MetricItem[];
}

export function HeroSection({ heroProduct, metrics }: HeroSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-ink-luxury text-white">
      {/* 背景底图与暗色遮罩，保留川味高级质感 */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity"
        style={{ backgroundImage: "url('/images/banners/hero-bg.webp')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-brand-ink/80 via-brand-ink/75 to-brand-ink" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-24 lg:pt-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* 左侧主叙事 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-4 py-1.5 text-xs font-medium text-brand-gold">
              <Factory className="h-3.5 w-3.5" />
              <span>四川聚鑫华睿食品有限公司 · 源头底料定制工厂</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              传统川味与
              <span className="text-brand-red">数智标准</span>
              的相遇
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
              专注全国火锅行业调味与食材标准化。集研发、生产、OEM/ODM 贴牌定制与门店应用服务于一体，以「选、配、炒、煨、沉」五道古法工序，赋能餐饮品牌实现“千店一味”。
            </p>

            {/* 双引擎 CTA：主按钮 B2B 供应链，次按钮 自营品牌与加盟 */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-sm bg-brand-red px-7 py-3.5 text-sm font-semibold text-white shadow-elevated transition-all hover:bg-brand-redDark"
              >
                <Sparkles className="h-4 w-4" />
                <span>免费申请底料试样 / OEM定制</span>
              </button>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-sm border border-brand-gold/50 bg-white/5 px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-white/10"
              >
                <span>浏览B2B主营产品</span>
                <ArrowRight className="h-4 w-4 text-brand-gold" />
              </Link>

              <Link
                href="/brand"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm text-brand-gold/90 hover:text-brand-yellow transition-colors"
              >
                <Flame className="h-4 w-4" />
                <span>了解旗下「俏八妹」自营品牌 →</span>
              </Link>
            </div>
          </motion.div>

          {/* 右侧视觉锚点：动态读取数据库第一条推荐产品，不再硬编码 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-xl border border-brand-gold/30 bg-brand-charcoal/90 p-5 shadow-elevated backdrop-blur">
              <div className="overflow-hidden rounded-lg">
                <img
                  src={heroProduct?.imageUrl || '/images/products/master-2-base.webp'}
                  alt={heroProduct?.name || '聚鑫华睿核心火锅底料'}
                  className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
              <div className="mt-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-brand-gold">
                    SIGNATURE B2B SERIES
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    {heroProduct?.name || '源头定制底料系列'}
                  </h3>
                  <p className="text-xs text-white/65 line-clamp-1">
                    {heroProduct?.moq || '源头直供 · 支持配方保密与柔性贴牌生产'}
                  </p>
                </div>
                <Link
                  href={heroProduct ? `/products/${heroProduct.slug}` : '/products'}
                  className="shrink-0 rounded bg-brand-red/90 px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-red"
                >
                  查看参数
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 底部核心数据信任带（动态来自后台配置） */}
        <div className="mt-16 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 lg:grid-cols-4">
          {metrics.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="font-display text-3xl font-bold text-brand-gold sm:text-4xl">
                {item.value}
              </div>
              <div className="text-sm font-semibold text-white">{item.label}</div>
              <div className="text-xs text-white/55">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <InquiryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultType="OEM_SAMPLE"
        title="B2B 供应链试样 / OEM贴牌申请"
      />
    </section>
  );
}
