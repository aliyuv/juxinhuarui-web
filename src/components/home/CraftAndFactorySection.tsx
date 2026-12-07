/**
 * 首页模块三：源头工厂实力（古法五道工序 + 四大稳定系统 + OEM/ODM 定制流程）
 * 强化 B2B 源头定制生产企业的核心信任背书。
 */
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { CRAFT_STEPS, OEM_STEPS, STABILITY_SYSTEMS } from '@/data/site-config';
import { SectionHeader } from '@/components/shared/SectionHeader';

export function CraftAndFactorySection({ stabilityImage }: { stabilityImage: string }) {
  return (
    <section id="factory" className="bg-ink-luxury py-20 lg:py-24 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
        {/* 古法五道工序 */}
        <div>
          <SectionHeader
            eyebrow="TRADITIONAL CRAFTSMANSHIP"
            title="寻味北纬31° · 古法五道工序"
            description="选、配、炒、煨、沉五道传统工艺结合数智化温控产线，成就麻、辣、鲜、香、醇五重川渝正宗风味。"
            theme="dark"
          />

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {CRAFT_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-xl border border-brand-gold/25 bg-brand-charcoal/80 p-6 transition-all hover:border-brand-red/70"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-brand-gold/80">STEP {item.step}</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-red/60 bg-brand-red/15 font-display text-xl font-bold text-brand-red">
                    {item.char}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/65">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 四大稳定系统 */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                <ShieldCheck className="h-4 w-4" />
                <span>FOUR STABILITY SYSTEMS</span>
              </div>
              <h3 className="font-display text-2xl font-bold sm:text-3xl">
                四大稳定系统，筑牢连锁餐饮供应链护城河
              </h3>
              <p className="text-sm leading-relaxed text-white/70">
                围绕品控、生产、服务、管理四大维度，保障从实验室打样到全国门店大批量交付的零偏差稳定出品。
              </p>
              <div className="overflow-hidden rounded-lg border border-white/10 bg-white p-2">
                <img
                  src={stabilityImage}
                  alt="聚鑫华睿四大稳定系统实景"
                  loading="lazy"
                  className="w-full h-auto rounded object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {STABILITY_SYSTEMS.map((sys) => (
                <div
                  key={sys.title}
                  className="rounded-xl border border-white/10 bg-brand-ink/80 p-5 space-y-2"
                >
                  <div className="text-[11px] font-mono tracking-widest text-brand-gold/80">
                    {sys.en}
                  </div>
                  <h4 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-red shrink-0" />
                    <span>{sys.title}</span>
                  </h4>
                  <p className="text-xs leading-relaxed text-white/65">{sys.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* OEM / ODM 贴牌定制 4步流程 */}
        <div>
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              OEM / ODM CUSTOMIZATION
            </span>
            <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              餐饮品牌贴牌代工 · 4步高效落地
            </h3>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {OEM_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-brand-gold/20 bg-brand-charcoal/60 p-6"
              >
                <div className="font-display text-3xl font-bold text-brand-red/90">{item.step}</div>
                <h4 className="mt-3 text-base font-bold text-white">{item.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-white/65">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
