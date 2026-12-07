/**
 * 聚鑫华睿官网首页（Server Component）
 * 所有业务数据（推荐产品、门店、新闻、核心指标、招牌锅底、口碑、展示图）全部动态读取自数据库。
 */
import { HeroSection } from '@/components/home/HeroSection';
import { SupplyChainSection } from '@/components/home/SupplyChainSection';
import { CraftAndFactorySection } from '@/components/home/CraftAndFactorySection';
import { BrandAndFranchiseSection } from '@/components/home/BrandAndFranchiseSection';
import { PartnersAndTestimonials } from '@/components/home/PartnersAndTestimonials';
import { productService } from '@/services/product.service';
import { newsService } from '@/services/news.service';
import { storeRepository } from '@/repositories/store.repository';
import { settingService } from '@/services/setting.service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [featuredProducts, stores, latestNews, settings] = await Promise.all([
    productService.listProducts({ featured: true }),
    storeRepository.findMany(),
    newsService.listNews({ limit: 3 }),
    settingService.getSiteSettings(),
  ]);

  return (
    <>
      <HeroSection heroProduct={featuredProducts[0]} metrics={settings.metrics} />
      <SupplyChainSection products={featuredProducts} />
      <CraftAndFactorySection stabilityImage={settings.contact.stabilityImage} />
      <BrandAndFranchiseSection stores={stores} signaturePots={settings.signaturePots} />
      <PartnersAndTestimonials
        latestNews={latestNews}
        partnersWallImage={settings.contact.partnersWallImage}
        testimonials={settings.testimonials}
      />
    </>
  );
}
