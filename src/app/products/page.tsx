/**
 * B2B 主营供应链产品列表页（/products）
 */
import type { Metadata } from 'next';
import { productService } from '@/services/product.service';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { ProductCatalogClient } from '@/components/products/ProductCatalogClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'B2B 供应链产品与OEM底料定制',
  description: '聚鑫华睿主营酶解牛油底料、清油底料、专用红油、调味粉与番茄底料，支持免费寄样与餐饮连锁 OEM/ODM 贴牌定制。',
};

export default async function ProductsPage() {
  const products = await productService.listProducts();

  return (
    <div className="bg-rice-paper">
      {/* 页面横幅 */}
      <section className="relative bg-ink-luxury py-16 lg:py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="OUR SUPPLY CHAIN PRODUCTS"
            title="精选川渝调味 · 源头工厂直供"
            description="选、配、炒、煨、沉五道古法工序；麻、辣、鲜、香、醇五重香气弥漫。所有商用底料均支持免费试样与专属 OEM/ODM 定制。"
            theme="dark"
          />
        </div>
      </section>

      {/* 产品筛选与网格 */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ProductCatalogClient products={products} />
      </section>
    </div>
  );
}
