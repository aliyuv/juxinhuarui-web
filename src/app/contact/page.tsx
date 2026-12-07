/**
 * 联系我们 & 常见问题页（/contact）
 */
import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO } from '@/data/site-config';
import { settingService } from '@/services/setting.service';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { InquiryForm } from '@/components/shared/InquiryForm';
import { FaqAccordion } from '@/components/contact/FaqAccordion';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '联系我们与常见问题',
  description: '联系四川聚鑫华睿食品有限公司，咨询火锅底料 OEM/ODM 贴牌定制、试样采购及俏八妹加盟合作。',
};

export default async function ContactPage() {
  const settings = await settingService.getSiteSettings();
  const { contact, faqs } = settings;
  return (
    <div className="bg-rice-paper">
      <section className="bg-ink-luxury py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="CONTACT US"
            title="从咨询到合作 · 随时联系我们"
            description={`“${COMPANY_INFO.culture}” —— 欢迎全国餐饮品牌与创业伙伴预约考察或致电咨询。`}
            theme="dark"
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* 左侧联系信息 */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-5">
              <h2 className="font-display text-xl font-bold text-brand-ink">总部联系方式</h2>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-brand-red shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-brand-muted">全国服务热线 / 业务手机</div>
                  <div className="text-base font-bold text-brand-ink">{contact.phone}</div>
                  <div className="text-sm text-brand-ink/80">{contact.mobile}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-brand-red shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-brand-muted">商务邮箱</div>
                  <div className="text-sm font-medium text-brand-ink">{contact.email}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-brand-red shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-brand-muted">公司地址</div>
                  <div className="text-sm leading-relaxed text-brand-ink">
                    {contact.address}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-brand-ink/10 bg-white p-4 text-center shadow-sm">
                <img
                  src={contact.qiaobameiQr}
                  alt="俏八妹抖音二维码"
                  className="mx-auto h-28 w-28 object-contain"
                />
                <p className="mt-2 text-xs font-medium text-brand-ink">扫一扫了解俏八妹</p>
              </div>
              <div className="rounded-xl border border-brand-ink/10 bg-white p-4 text-center shadow-sm">
                <img
                  src={contact.founderQr}
                  alt="创始人军哥二维码"
                  className="mx-auto h-28 w-28 object-contain"
                />
                <p className="mt-2 text-xs font-medium text-brand-ink">扫一扫了解创始人军哥</p>
              </div>
            </div>
          </div>

          {/* 右侧在线留言 */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-brand-ink/10 bg-white p-6 sm:p-8 shadow-card">
              <h2 className="font-display text-2xl font-bold text-brand-ink mb-2">
                在线留言 · 探讨更多合作机会
              </h2>
              <p className="text-xs text-brand-muted mb-6">
                无论是 B2B 供应链底料采购、OEM 贴牌代工还是品牌加盟合作，提交后我们将第一时间回电。
              </p>
              <InquiryForm
                defaultType="CONTACT"
                showCompanyField
                submitLabel="提交商务咨询"
              />
            </div>
          </div>
        </div>

        {/* 常见问题 FAQ */}
        <div className="mt-20 max-w-4xl mx-auto">
          <SectionHeader
            eyebrow="FREQUENTLY ASKED QUESTIONS"
            title="常见问题解答"
            description="关于 OEM/ODM 贴牌定制、底料味型及俏八妹加盟扶持的常见疑问。"
          />
          <div className="mt-8">
            <FaqAccordion faqs={faqs} />
          </div>
        </div>
      </section>
    </div>
  );
}
