/**
 * 首页模块四：旗下自营品牌「俏八妹第三代地摊火锅」与招商加盟入口（次一级权重）
 * 定位为“以源头工厂赋能自营样板品牌，再用真实门店模型反哺全国加盟商”。
 */
import Link from 'next/link';
import type { Store } from '@prisma/client';
import { ArrowRight, Flame, MapPin } from 'lucide-react';
import type { PotItem } from '@/services/setting.service';
import { SectionHeader } from '@/components/shared/SectionHeader';

interface BrandAndFranchiseSectionProps {
  stores: Store[];
  signaturePots: PotItem[];
}

export function BrandAndFranchiseSection({ stores, signaturePots }: BrandAndFranchiseSectionProps) {
  return (
    <section className="bg-brand-cream py-20 lg:py-24 border-y border-brand-ink/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* 顶部品牌介绍与双按钮 */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <SectionHeader
              eyebrow="OWNED BRAND & FRANCHISE"
              title="旗下自营标杆：俏八妹第三代地摊火锅"
              description="依托聚鑫华睿源头底料供应链优势，以“6种招牌锅底 + 6种经典有料锅 + 3/6/9元透明定价 + 山野露营社交氛围”打造高复购门店样板，同步面向全国开放整店输出与加盟合作。"
              align="left"
            />
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/brand"
                className="inline-flex items-center gap-2 rounded-sm bg-brand-ink px-6 py-3 text-sm font-semibold text-white hover:bg-brand-charcoal transition-colors"
              >
                <Flame className="h-4 w-4 text-brand-yellow" />
                <span>探索俏八妹品牌专题</span>
              </Link>
              <Link
                href="/franchise"
                className="inline-flex items-center gap-2 rounded-sm border border-brand-red px-6 py-3 text-sm font-semibold text-brand-red hover:bg-brand-red hover:text-white transition-colors"
              >
                <span>查看加盟扶持与预约</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="rounded-2xl bg-white p-6 shadow-card border border-brand-ink/10 text-center max-w-sm w-full">
              <img
                src="/images/brand/qiaobamei-logo.png"
                alt="俏八妹第三代地摊火锅 Logo"
                className="mx-auto h-20 w-auto object-contain"
              />
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-brand-ink/10 pt-4 text-center">
                <div>
                  <div className="font-display text-lg font-bold text-brand-red">6+6</div>
                  <div className="text-[11px] text-brand-muted">锅底与有料锅</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-brand-red">3/6/9元</div>
                  <div className="text-[11px] text-brand-muted">透明亲民定价</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-brand-red">底价直供</div>
                  <div className="text-[11px] text-brand-muted">源头工厂赋能</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 招牌锅底横向展示 */}
        <div>
          <h3 className="font-display text-xl font-bold text-brand-ink mb-5">
            招牌锅底与经典有料锅
          </h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {signaturePots.map((pot) => (
              <div
                key={pot.image}
                className="group overflow-hidden rounded-xl bg-white shadow-card border border-brand-ink/10"
              >
                <div className="aspect-[3/4] overflow-hidden bg-brand-ink">
                  <img
                    src={pot.image}
                    alt={pot.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 门店实景卡片 */}
        <div>
          <h3 className="font-display text-xl font-bold text-brand-ink mb-5">
            全国代表门店实景
          </h3>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((store) => (
              <div
                key={store.id}
                className="overflow-hidden rounded-xl bg-white shadow-card border border-brand-ink/10"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={store.imageUrl}
                    alt={store.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded bg-brand-yellow px-2.5 py-0.5 text-[11px] font-bold text-brand-ink">
                    {store.badge}
                  </span>
                </div>
                <div className="p-4">
                  <h4 className="font-display text-base font-bold text-brand-ink">{store.name}</h4>
                  <p className="mt-1 flex items-center gap-1 text-xs text-brand-muted">
                    <MapPin className="h-3.5 w-3.5 text-brand-red shrink-0" />
                    <span>{store.city}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
