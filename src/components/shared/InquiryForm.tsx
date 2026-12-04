'use client';

/**
 * 通用高转化留资表单组件（InquiryForm）
 * 统一复用于：B2B 试样/OEM定制弹窗、招商加盟预约页、联系我们留言板。
 * 提交后直连 POST /api/leads，完成校验、落库与 Webhook 实时通知。
 */
import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

export type LeadType = 'OEM_SAMPLE' | 'FRANCHISE' | 'CONTACT';

interface InquiryFormProps {
  defaultType: LeadType;
  defaultProduct?: string;
  showRegionFields?: boolean;
  showCompanyField?: boolean;
  submitLabel?: string;
  onSuccess?: () => void;
}

export function InquiryForm({
  defaultType,
  defaultProduct = '',
  showRegionFields = false,
  showCompanyField = true,
  submitLabel = '立即提交咨询',
  onSuccess,
}: InquiryFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [productInterest, setProductInterest] = useState(defaultProduct);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: defaultType,
          name,
          phone,
          company,
          province,
          city,
          district,
          productInterest,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || '提交失败，请检查填写内容');
        return;
      }

      setSuccessMsg(json.message || '提交成功，专属顾问将尽快与您联系！');
      setName('');
      setPhone('');
      setCompany('');
      setProvince('');
      setCity('');
      setDistrict('');
      setMessage('');
      onSuccess?.();
    } catch {
      setError('网络异常，请稍后重试或直接拨打 400-888-1156');
    } finally {
      setSubmitting(false);
    }
  }

  if (successMsg) {
    return (
      <div
        role="status"
        className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <p className="text-base font-semibold text-emerald-900">{successMsg}</p>
        <p className="text-xs text-emerald-700">
          如需加急对接，也可直接拨打全国服务热线：400-888-1156
        </p>
        <button
          type="button"
          onClick={() => setSuccessMsg('')}
          className="mt-2 rounded bg-emerald-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
        >
          继续提交新咨询
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-brand-ink mb-1.5">
            您的姓名 <span className="text-brand-red">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：张先生 / 李女士"
            className="w-full rounded border border-brand-ink/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-ink mb-1.5">
            联系电话 <span className="text-brand-red">*</span>
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="请输入11位手机号"
            className="w-full rounded border border-brand-ink/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
          />
        </div>
      </div>

      {showCompanyField && (
        <div>
          <label className="block text-xs font-medium text-brand-ink mb-1.5">
            企业 / 餐饮品牌名称（选填）
          </label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="例如：某某连锁火锅 / 餐饮管理公司"
            className="w-full rounded border border-brand-ink/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
          />
        </div>
      )}

      {showRegionFields && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1.5">意向省份</label>
            <input
              type="text"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="如：四川省"
              className="w-full rounded border border-brand-ink/15 bg-white px-3 py-2 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1.5">意向城市</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="如：成都市"
              className="w-full rounded border border-brand-ink/15 bg-white px-3 py-2 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1.5">意向区县</label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="如：高新区"
              className="w-full rounded border border-brand-ink/15 bg-white px-3 py-2 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
            />
          </div>
        </div>
      )}

      {defaultType === 'OEM_SAMPLE' && (
        <div>
          <label className="block text-xs font-medium text-brand-ink mb-1.5">
            意向底料 / 定制方向
          </label>
          <input
            type="text"
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value)}
            placeholder="例如：大师2号牛油底料免费寄样 / OEM 专属味型研发"
            className="w-full rounded border border-brand-ink/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-brand-ink mb-1.5">
          详细需求说明（选填）
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="可说明门店数量、预计月采购量、口味偏好或开店计划..."
          className="w-full rounded border border-brand-ink/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-red focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-brand-red"
        >
          ⚠️ {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full flex items-center justify-center gap-2 rounded bg-brand-red py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-redDark disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? '正在提交...' : submitLabel}</span>
      </button>
    </form>
  );
}
