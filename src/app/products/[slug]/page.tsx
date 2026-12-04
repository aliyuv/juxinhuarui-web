/**
 * B2B 供应链产品详情页（/products/[slug]）
 * 彻底替代原站暴露 “IMG_0557 / ¥0.00” 的简陋详情页，展示完整产品参数并内置试样/OEM 留资表单。
 */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, PackageCheck, ShieldCheck } from 'lucide-react';
import { productService } from '@/services/product.service';
import { InquiryForm } from '@/components/shared/InquiryForm';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await productService.getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  return (
    <div className="bg-rice-paper py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted hover:text-brand-red mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回供应链产品库</span>
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          {/* 左侧：高清产品实拍图与核心优势 */}
          <div className="lg:col-span-6 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-brand-ink/10 bg-white shadow-card">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-auto max-h-[480px] object-cover"
              />
            </div>

            <div className="rounded-xl border border-brand-ink/10 bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-brand-ink">产品详情与工艺说明</h2>
              <p className="text-sm leading-relaxed text-brand-ink/80">{product.description}</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
                <div className="flex items-start gap-2 text-xs text-brand-ink/80">
                  <CheckCircle2 className="h-4 w-4 text-brand-red shrink-0 mt-0.5" />
                  <span>支持餐饮连锁专属配方保密与贴牌定制</span>
                </div>
                <div className="flex items-start gap-2 text-xs text-brand-ink/80">
                  <ShieldCheck className="h-4 w-4 text-brand-red shrink-0 mt-0.5" />
                  <span>四大稳定系统品控，批次风味高度一致</span>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：商用规格参数 + 直连试样表单 */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl border border-brand-ink/10 bg-white p-6 sm:p-8 shadow-card">
              <span className="inline-block rounded bg-brand-red/10 px-3 py-1 text-xs font-semibold text-brand-red">
                {product.category} · 源头工厂直供
              </span>
              <h1 className="mt-3 font-display text-3xl font-bold text-brand-ink">
                {product.name}
              </h1>
              <p className="mt-2 text-sm text-brand-muted">{product.subtitle}</p>

              <dl className="mt-6 divide-y divide-brand-ink/10 rounded-xl bg-brand-paper p-4 text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-brand-muted shrink-0">风味特点</dt>
                  <dd className="font-medium text-brand-ink text-right">{product.flavorProfile}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-brand-muted shrink-0">商用规格</dt>
                  <dd className="font-medium text-brand-ink text-right">{product.specs}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-brand-muted shrink-0">合作政策</dt>
                  <dd className="font-semibold text-brand-red text-right flex items-center gap-1">
                    <PackageCheck className="h-4 w-4 shrink-0" />
                    <span>{product.moq}</span>
                  </dd>
                </div>
              </dl>

              <div className="mt-7 border-t border-brand-ink/10 pt-6">
                <h2 className="font-display text-lg font-bold text-brand-ink mb-1">
                  免费申请本款样品 / 获取批发报价
                </h2>
                <p className="text-xs text-brand-muted mb-5">
                  填写信息后，源头工厂客户经理将尽快与您核对寄样地址与定制需求。
                </p>
                <InquiryForm
                  defaultType="OEM_SAMPLE"
                  defaultProduct={product.name}
                  showCompanyField
                  submitLabel="提交申请，免费获取样品与报价"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
