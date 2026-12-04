/**
 * 聚鑫华睿官网首页（Server Component）
 * 服务端直接通过 Service/Repository 层拉取数据库中的真实产品、门店与新闻数据，
 * 实现极速首屏渲染（SSR）与最佳百度/谷歌 SEO 收录效果。
 */
import { HeroSection } from '@/components/home/HeroSection';
import { SupplyChainSection } from '@/components/home/SupplyChainSection';
import { CraftAndFactorySection } from '@/components/home/CraftAndFactorySection';
import { BrandAndFranchiseSection } from '@/components/home/BrandAndFranchiseSection';
import { PartnersAndTestimonials } from '@/components/home/PartnersAndTestimonials';
import { productService } from '@/services/product.service';
import { newsService } from '@/services/news.service';
import { storeRepository } from '@/repositories/store.repository';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  // 并行加载首页所需的 B2B 精选产品、俏八妹门店与最新动态
  const [featuredProducts, stores, latestNews] = await Promise.all([
    productService.listProducts({ featured: true }),
    storeRepository.findMany(),
    newsService.listNews({ limit: 3 }),
  ]);

  return (
    <>
      {/* 1. 源头工厂首屏与核心数据 */}
      <HeroSection />
      {/* 2. B2B 供应链核心产品（第一权重） */}
      <SupplyChainSection products={featuredProducts} />
      {/* 3. 古法五道工序 + 四大稳定系统 + OEM/ODM 流程 */}
      <CraftAndFactorySection />
      {/* 4. 旗下自营品牌俏八妹 & 招商加盟入口（次一级权重） */}
      <BrandAndFranchiseSection stores={stores} />
      {/* 5. 合作伙伴墙 + 客户口碑 + 新闻动态 */}
      <PartnersAndTestimonials latestNews={latestNews} />
    </>
  );
}
