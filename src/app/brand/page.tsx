/**
 * 自营品牌专题页：俏八妹第三代地摊火锅（/brand）
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Flame, MapPin } from 'lucide-react';
import { storeRepository } from '@/repositories/store.repository';
import { settingService } from '@/services/setting.service';
import { SectionHeader } from '@/components/shared/SectionHeader';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '自营品牌 · 俏八妹第三代地摊火锅',
  description: '聚鑫华睿旗下自主餐饮标杆品牌：六种招牌锅底、六种经典有料锅、山野露营松弛氛围与 3/6/9 元透明定价。',
};

export default async function BrandPage() {
  const [stores, settings] = await Promise.all([
    storeRepository.findMany(),
    settingService.getSiteSettings(),
  ]);

  return (
    <div className="bg-rice-paper">
      {/* 品牌首屏 */}
      <section className="relative bg-ink-luxury py-16 lg:py-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/15 border border-brand-yellow/40 px-3.5 py-1 text-xs font-semibold text-brand-yellow">
                <Flame className="h-3.5 w-3.5" />
                <span>聚鑫华睿旗下自主品牌</span>
              </span>
              <h1 className="font-display text-4xl font-bold sm:text-5xl">
                俏八妹第三代地摊火锅
              </h1>
              <p className="text-base leading-relaxed text-white/80">
                六种锅底、六种有料锅、百种新鲜特色菜品，搭配山野露营般的松弛环境，让食客闲闲静静地“涮”着正宗川味。秉承“客至心常热，人走茶不凉”的服务宗旨，以 3元、6元、9元透明定价做到人均小几十、吃得巴适。
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  href="/franchise"
                  className="inline-flex items-center gap-2 rounded-sm bg-brand-red px-6 py-3 text-sm font-semibold text-white hover:bg-brand-redDark"
                >
                  <span>了解招商加盟与整店输出</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
                >
                  <span>了解背后源头工厂供应链</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="rounded-2xl bg-white p-8 shadow-elevated max-w-sm w-full text-center">
                <img
                  src="/images/brand/qiaobamei-logo.png"
                  alt="俏八妹 Logo"
                  className="mx-auto h-24 w-auto object-contain"
                />
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-brand-ink/10 pt-5">
                  <div>
                    <div className="font-display text-2xl font-bold text-brand-red">6+</div>
                    <div className="text-xs text-brand-muted">招牌锅底 & 有料锅</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-brand-red">100%</div>
                    <div className="text-xs text-brand-muted">源头工厂品控直供</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-brand-red">20+年</div>
                    <div className="text-xs text-brand-muted">餐饮运营沉淀</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-brand-red">96%</div>
                    <div className="text-xs text-brand-muted">门店食客满意率</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 招牌锅底矩阵 */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="SIGNATURE POTS"
          title="招牌锅底 · 每一口都是源头好料"
          description="由聚鑫华睿研发中心专属定制的酶解牛油红汤与多款经典有料锅底，兼顾川渝醇厚与大众复购体验。"
        />
        <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {settings.signaturePots.map((pot) => (
            <div key={pot.image} className="overflow-hidden rounded-xl bg-white shadow-card border border-brand-ink/10">
              <img src={pot.image} alt={pot.name} className="w-full aspect-[3/4] object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* 全国代表门店 */}
      <section className="bg-brand-cream py-16 border-t border-brand-ink/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="STORE NETWORK"
            title="俏八妹全国代表门店分布"
            description="兰州西站旗舰店、白银中心街店、白银苹果街店、靖远店、景泰店等多店持续火热经营。"
          />
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((store) => (
              <div
                key={store.id}
                className="overflow-hidden rounded-xl bg-white shadow-card border border-brand-ink/10"
              >
                <div className="relative h-48">
                  <img src={store.imageUrl} alt={store.name} className="h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded bg-brand-yellow px-2.5 py-0.5 text-xs font-bold text-brand-ink">
                    {store.badge}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-brand-ink">{store.name}</h3>
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-brand-red font-medium">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{store.city}</span>
                  </p>
                  <p className="mt-2 text-xs text-brand-muted leading-relaxed">{store.address}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
