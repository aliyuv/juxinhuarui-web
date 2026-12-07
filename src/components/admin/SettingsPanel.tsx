'use client';

/**
 * 站点动态配置与 FAQ 管理面板（SettingsPanel）
 * 让运营人员直接在后台修改：联系电话/手机/邮箱/地址、二维码与合作品牌墙图片、首页4大核心指标、常见问题 FAQ。
 * 保存后写入数据库 SiteSetting 表，全站前台即时生效，彻底告别改文字还要动代码！
 */
import { useState, type FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type { SiteSettingsData } from '@/services/setting.service';
import { ImageUploadField } from './ImageUploadField';

interface SettingsPanelProps {
  settings: SiteSettingsData;
  onSettingsChange: (next: SiteSettingsData) => void;
  onNotify: (msg: string) => void;
}

export function SettingsPanel({ settings, onSettingsChange, onNotify }: SettingsPanelProps) {
  const [form, setForm] = useState<SiteSettingsData>(settings);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: {
            ...form.contact,
            phoneRaw: form.contact.phone.replace(/[^0-9]/g, '') || form.contact.phoneRaw,
          },
          metrics: form.metrics,
          faqs: form.faqs.filter((f) => f.q.trim() && f.a.trim()),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(`保存失败：${json.error}`);
        return;
      }
      onSettingsChange(json.data);
      setForm(json.data);
      onNotify(json.message || '站点配置已保存并生效！');
    } catch {
      onNotify('网络异常，保存失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* 1. 联系方式与总部地址 */}
      <div className="rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-4">
        <h2 className="font-display text-lg font-bold text-brand-ink">1. 公司联系方式与总部地址</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1">全国服务热线</label>
            <input
              required
              value={form.contact.phone}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })
              }
              className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1">业务手机</label>
            <input
              required
              value={form.contact.mobile}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, mobile: e.target.value } })
              }
              className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1">商务邮箱</label>
            <input
              required
              value={form.contact.email}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
              }
              className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-brand-ink mb-1">总部详细地址</label>
          <input
            required
            value={form.contact.address}
            onChange={(e) =>
              setForm({ ...form, contact: { ...form.contact, address: e.target.value } })
            }
            className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
          <ImageUploadField
            label="俏八妹官方二维码"
            value={form.contact.qiaobameiQr}
            onChange={(url) => setForm({ ...form, contact: { ...form.contact, qiaobameiQr: url } })}
          />
          <ImageUploadField
            label="创始人军哥二维码"
            value={form.contact.founderQr}
            onChange={(url) => setForm({ ...form, contact: { ...form.contact, founderQr: url } })}
          />
          <ImageUploadField
            label="首页合作伙伴墙大图"
            value={form.contact.partnersWallImage}
            onChange={(url) =>
              setForm({ ...form, contact: { ...form.contact, partnersWallImage: url } })
            }
          />
          <ImageUploadField
            label="首页四大稳定系统实景图"
            value={form.contact.stabilityImage}
            onChange={(url) =>
              setForm({ ...form, contact: { ...form.contact, stabilityImage: url } })
            }
          />
        </div>
      </div>

      {/* 2. 首页 4 大核心实力数据 */}
      <div className="rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-4">
        <h2 className="font-display text-lg font-bold text-brand-ink">2. 首页核心实力数据（4 项）</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {form.metrics.map((m, idx) => (
            <div key={idx} className="rounded-lg border border-brand-ink/10 bg-brand-paper/50 p-3 space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  placeholder="数值（如 300+）"
                  value={m.value}
                  onChange={(e) => {
                    const next = [...form.metrics];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setForm({ ...form, metrics: next });
                  }}
                  className="rounded border border-brand-ink/15 bg-white px-2.5 py-1.5 text-xs font-bold text-brand-red"
                />
                <input
                  required
                  placeholder="指标标题"
                  value={m.label}
                  onChange={(e) => {
                    const next = [...form.metrics];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setForm({ ...form, metrics: next });
                  }}
                  className="col-span-2 rounded border border-brand-ink/15 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <input
                required
                placeholder="一句话补充说明"
                value={m.desc}
                onChange={(e) => {
                  const next = [...form.metrics];
                  next[idx] = { ...next[idx], desc: e.target.value };
                  setForm({ ...form, metrics: next });
                }}
                className="w-full rounded border border-brand-ink/15 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. 联系我们页面 FAQ 问答管理 */}
      <div className="rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-brand-ink">
            3. 常见问题 FAQ 管理（{form.faqs.length} 条）
          </h2>
          <button
            type="button"
            onClick={() => setForm({ ...form, faqs: [...form.faqs, { q: '', a: '' }] })}
            className="inline-flex items-center gap-1 rounded border border-brand-red/40 bg-brand-red/5 px-3 py-1.5 text-xs font-semibold text-brand-red hover:bg-brand-red hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新增一条 FAQ</span>
          </button>
        </div>

        <div className="space-y-3">
          {form.faqs.map((faq, idx) => (
            <div key={idx} className="rounded-lg border border-brand-ink/10 bg-brand-paper/40 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  required
                  placeholder="问题（Q）"
                  value={faq.q}
                  onChange={(e) => {
                    const next = [...form.faqs];
                    next[idx] = { ...next[idx], q: e.target.value };
                    setForm({ ...form, faqs: next });
                  }}
                  className="flex-1 rounded border border-brand-ink/15 bg-white px-3 py-1.5 text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, faqs: form.faqs.filter((_, i) => i !== idx) })
                  }
                  aria-label={`删除第 ${idx + 1} 条 FAQ`}
                  className="text-brand-muted hover:text-brand-red p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                required
                rows={2}
                placeholder="回答（A）"
                value={faq.a}
                onChange={(e) => {
                  const next = [...form.faqs];
                  next[idx] = { ...next[idx], a: e.target.value };
                  setForm({ ...form, faqs: next });
                }}
                className="w-full rounded border border-brand-ink/15 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-redDark disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? '正在保存...' : '保存所有站点设置与 FAQ'}</span>
        </button>
      </div>
    </form>
  );
}
