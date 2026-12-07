/**
 * 招商加盟专题页（/franchise）
 * 清晰拆解：源头工厂赋能优势 -> 总部 6 大全链路扶持 -> 在线加盟预约表单（含省市区字段）。
 */
import type { Metadata } from 'next';
import { CheckCircle2, Phone } from 'lucide-react';
import { FRANCHISE_SUPPORTS } from '@/data/site-config';
import { settingService } from '@/services/setting.service';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { InquiryForm } from '@/components/shared/InquiryForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '俏八妹第三代地摊火锅 · 招商加盟',
  description: '依托聚鑫华睿源头底料工厂底价直供，提供选址评估、VI装修设计、系统培训、开业预售及线上引流全链路扶持。',
};

export default async function FranchisePage() {
  const { contact } = await settingService.getSiteSettings();
  return (
    <div className="bg-rice-paper">
      {/* 招商横幅 */}
      <section className="relative bg-ink-luxury py-16 lg:py-20 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/images/banners/franchise-hero.webp')" }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="FRANCHISE PARTNERSHIP"
            title="俏八妹第三代地摊火锅 · 招商加盟"
            description="背靠四川聚鑫华睿源头底料工厂，从选址、VI 装修、技术培训到核心食材底价直供与线上营销陪跑，助力创业者低门槛稳健开店。"
            theme="dark"
          />
        </div>
      </section>

      {/* 总部 6 大扶持 */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="HEADQUARTERS SUPPORT"
          title="总部六大全链路开店扶持"
          description="无餐饮经验也可轻松上手，标准化底料与整店输出体系全面降低经营难度。"
        />

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FRANCHISE_SUPPORTS.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-brand-gold">
                  SUPPORT 0{idx + 1}
                </span>
                <CheckCircle2 className="h-5 w-5 text-brand-red" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-brand-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 加盟预约表单 */}
      <section className="bg-brand-cream py-16 border-t border-brand-ink/10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-brand-ink/10 bg-white p-6 sm:p-10 shadow-elevated">
            <div className="text-center mb-8">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
                APPLY FOR FRANCHISE
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-brand-ink sm:text-3xl">
                预约考察 · 获取最新加盟政策与盈利测算表
              </h2>
              <p className="mt-2 text-xs text-brand-muted">
                或直接致电全国招商热线：
                <a href={`tel:${contact.phoneRaw}`} className="font-semibold text-brand-red ml-1">
                  <Phone className="inline h-3.5 w-3.5 mr-0.5" />
                  {contact.phone}
                </a>
              </p>
            </div>

            <InquiryForm
              defaultType="FRANCHISE"
              showRegionFields
              showCompanyField={false}
              submitLabel="提交加盟预约申请"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
