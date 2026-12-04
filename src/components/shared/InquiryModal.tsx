'use client';

/**
 * 快捷咨询弹窗组件（InquiryModal）
 * 用于顶部导航、产品卡片、右侧悬浮栏等位置触发“免费申请试样 / OEM定制”弹窗。
 */
import { X } from 'lucide-react';
import { InquiryForm, type LeadType } from './InquiryForm';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  defaultType?: LeadType;
  defaultProduct?: string;
  title?: string;
}

export function InquiryModal({
  open,
  onClose,
  defaultType = 'OEM_SAMPLE',
  defaultProduct = '',
  title = '免费申请试样 / 供应链合作',
}: InquiryModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="relative w-full max-w-lg rounded-xl bg-brand-paper p-6 sm:p-8 shadow-elevated border border-brand-gold/30">
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭弹窗"
          className="absolute right-4 top-4 rounded-full p-1.5 text-brand-muted hover:bg-brand-ink/10 hover:text-brand-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
            JUXINHUARUI SUPPLY CHAIN
          </span>
          <h3 className="mt-1 font-display text-2xl font-bold text-brand-ink">{title}</h3>
          <p className="mt-1 text-xs text-brand-muted">
            填写联系方式，源头工厂大客户经理将在 2 小时内响应并安排寄样。
          </p>
        </div>

        <InquiryForm
          defaultType={defaultType}
          defaultProduct={defaultProduct}
          showCompanyField
          submitLabel="提交申请，获取样品与报价"
        />
      </div>
    </div>
  );
}
