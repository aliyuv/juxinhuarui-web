'use client';

/**
 * B2B 供应链产品交互目录组件（ProductCatalogClient）
 * 支持按味型分类实时筛选、进入规格详情页以及一键弹出免费试样申请窗。
 */
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Product } from '@prisma/client';
import { FlaskConical, PackageCheck } from 'lucide-react';
import { InquiryModal } from '@/components/shared/InquiryModal';

interface ProductCatalogClientProps {
  products: Product[];
}

export function ProductCatalogClient({ products }: ProductCatalogClientProps) {
  const [activeCategory, setActiveCategory] = useState('全部');
  const [modalProduct, setModalProduct] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ['全部', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    if (activeCategory === '全部') return products;
    return products.filter((p) => p.category === activeCategory);
  }, [activeCategory, products]);

  return (
    <>
      {/* 分类筛选条 */}
      <div className="flex flex-wrap items-center justify-center gap-2.5" role="tablist" aria-label="产品分类筛选">
        {categories.map((cat) => {
          const active = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-all ${
                active
                  ? 'bg-brand-red text-white shadow-sm'
                  : 'bg-white text-brand-ink border border-brand-ink/10 hover:border-brand-red/50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 产品网格 */}
      <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => (
          <article
            key={product.id}
            className="group flex flex-col overflow-hidden rounded-xl border border-brand-ink/10 bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
          >
            <Link href={`/products/${product.slug}`} className="relative block h-60 overflow-hidden bg-brand-cream">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded bg-brand-ink/85 px-3 py-1 text-xs font-medium text-brand-gold">
                {product.category}
              </span>
            </Link>

            <div className="flex flex-1 flex-col p-6">
              <Link href={`/products/${product.slug}`}>
                <h3 className="font-display text-xl font-bold text-brand-ink group-hover:text-brand-red transition-colors">
                  {product.name}
                </h3>
              </Link>
              <p className="mt-2 text-sm text-brand-muted">{product.subtitle}</p>

              <div className="mt-4 space-y-1.5 rounded-lg bg-brand-paper p-3 text-xs text-brand-ink/80">
                <div className="flex items-center gap-1.5">
                  <PackageCheck className="h-3.5 w-3.5 text-brand-red shrink-0" />
                  <span>风味：{product.flavorProfile}</span>
                </div>
                <div className="text-brand-muted">规格：{product.specs}</div>
                <div className="font-medium text-brand-red">{product.moq}</div>
              </div>

              <div className="mt-5 pt-4 border-t border-brand-ink/10 flex items-center justify-between gap-3">
                <Link
                  href={`/products/${product.slug}`}
                  className="text-sm font-medium text-brand-ink hover:text-brand-red"
                >
                  查看详细参数 →
                </Link>
                <button
                  type="button"
                  onClick={() => setModalProduct(product.name)}
                  className="inline-flex items-center gap-1.5 rounded bg-brand-red px-4 py-2 text-xs font-semibold text-white hover:bg-brand-redDark transition-colors"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>申请试样 / 报价</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <InquiryModal
        open={Boolean(modalProduct)}
        onClose={() => setModalProduct(null)}
        defaultType="OEM_SAMPLE"
        defaultProduct={modalProduct || ''}
        title={`申请试样：${modalProduct || ''}`}
      />
    </>
  );
}
