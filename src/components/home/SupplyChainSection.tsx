'use client';

/**
 * 首页模块二：B2B 供应链主营产品矩阵（SupplyChainSection）
 * 第一核心业务权重展示：彻底去除原站“¥0.00 立即购买”电商错误模板，
 * 升级为 B2B 专业选品卡片，支持一键查看规格参数与免费申请试样。
 */
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@prisma/client';
import { ArrowRight, FlaskConical, PackageCheck } from 'lucide-react';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { InquiryModal } from '@/components/shared/InquiryModal';

interface SupplyChainSectionProps {
  products: Product[];
}

export function SupplyChainSection({ products }: SupplyChainSectionProps) {
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  return (
    <section className="bg-rice-paper py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            eyebrow="B2B CORE SUPPLY CHAIN"
            title="源头工厂核心产品矩阵"
            description="专注酶解牛油、清油、番茄、干锅底料及专用红油/调味粉标准化生产，支持全国餐饮品牌按味型柔性定制与 OEM/ODM 贴牌。"
            align="left"
          />
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-red hover:text-brand-redDark shrink-0"
          >
            <span>查看全部供应链产品</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-brand-ink/10 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
            >
              <Link href={`/products/${product.slug}`} className="relative block h-52 overflow-hidden bg-brand-cream">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded bg-brand-ink/85 px-2.5 py-1 text-[11px] font-medium text-brand-gold backdrop-blur">
                  {product.category}
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <Link href={`/products/${product.slug}`}>
                  <h3 className="font-display text-lg font-bold text-brand-ink group-hover:text-brand-red transition-colors">
                    {product.name}
                  </h3>
                </Link>
                <p className="mt-1.5 text-xs leading-relaxed text-brand-muted line-clamp-2">
                  {product.subtitle}
                </p>

                <div className="mt-4 flex items-center gap-1.5 text-[11px] text-brand-ink/75">
                  <PackageCheck className="h-3.5 w-3.5 text-brand-red shrink-0" />
                  <span className="truncate">{product.flavorProfile}</span>
                </div>

                <div className="mt-5 pt-4 border-t border-brand-ink/10 flex items-center justify-between gap-2">
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-xs font-medium text-brand-muted hover:text-brand-ink"
                  >
                    规格详情 →
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product.name)}
                    className="inline-flex items-center gap-1 rounded bg-brand-red/10 px-3 py-1.5 text-xs font-semibold text-brand-red hover:bg-brand-red hover:text-white transition-colors"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>申请试样</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <InquiryModal
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        defaultType="OEM_SAMPLE"
        defaultProduct={selectedProduct || ''}
        title={`申请试样：${selectedProduct || ''}`}
      />
    </section>
  );
}
