'use client';

/**
 * 企业微信与 Webhook 通知配置面板（NotificationsPanel）
 * 支持在管理后台直接配置并保存至数据库，无需修改服务器 .env 文件：
 * - 通道 1：企业微信群机器人 Webhook（Vercel & 云服务器 100% 通用，强烈推荐）
 * - 通道 2：企业微信智能机器人 BotID / Secret / 接收人（Docker/云服务器长连接模式）
 */
import { useEffect, useState, type FormEvent } from 'react';
import { BellRing, Eye, EyeOff, Save, Send } from 'lucide-react';
import type { NotificationSettings } from '@/services/setting.service';

interface NotificationsPanelProps {
  initialConfig: NotificationSettings;
  isVercel?: boolean;
  onSaved: (next: NotificationSettings) => void;
  onTestPush: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function NotificationsPanel({
  initialConfig,
  isVercel = false,
  onSaved,
  onTestPush,
  onNotify,
}: NotificationsPanelProps) {
  const [form, setForm] = useState<NotificationSettings>(initialConfig);
  const [showSecret, setShowSecret] = useState(false);
  const [saving, setSaving] = useState(false);

  // 当接口异步加载到数据库已保存的配置时，自动同步到表单
  useEffect(() => {
    setForm(initialConfig);
  }, [initialConfig]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(`保存失败：${json.error}`);
        return;
      }
      onSaved(json.data);
      onNotify(json.message || '通知配置已保存并立即生效！');
    } catch {
      onNotify('网络异常，保存通知配置失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* 通道 1：企业微信群机器人 Webhook（推荐，Vercel & 云服务器通用） */}
      <div className="rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-brand-ink flex items-center gap-2">
              <BellRing className="h-5 w-5 text-brand-red" />
              <span>方式一：企业微信群机器人 Webhook（推荐 · 全平台通用）</span>
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              在企业微信群右上角「··· → 添加群机器人」复制 Webhook 链接贴入此处，Vercel 和云服务器均可 100% 稳定秒收预约通知。
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
            Vercel 兼容
          </span>
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-ink mb-1.5">
            群机器人 Webhook 地址（支持企业微信 / 钉钉 / 飞书）
          </label>
          <input
            type="url"
            value={form.webhookUrl}
            onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })}
            placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxxxxxxx-xxxx-xxxx"
            className="w-full rounded border border-brand-ink/15 px-3.5 py-2.5 text-xs font-mono focus:border-brand-red focus:outline-none"
          />
        </div>
      </div>

      {/* 通道 2：企业微信智能机器人长连接 */}
      <div className="rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-brand-ink">
              方式二：企业微信智能机器人长连接（Bot ID + Secret）
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              适用于常驻服务器（Docker / 阿里云 ECS / 本地电脑）部署；保存后系统会自动热重连企业微信长连接。
              {isVercel && (
                <span className="text-brand-red font-medium">
                  {' '}注意：当前运行在 Vercel 无服务器环境，长连接无法常驻，请优先使用上方「方式一：群机器人 Webhook」。
                </span>
              )}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            云服务器专用
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1.5">
              WECOM_BOT_ID（智能机器人 Bot ID）
            </label>
            <input
              type="text"
              value={form.wecomBotId}
              onChange={(e) => setForm({ ...form, wecomBotId: e.target.value })}
              placeholder="例如：aibRXT-k_bulnIG6DwPbpc453KR7vb8x7Wc"
              className="w-full rounded border border-brand-ink/15 px-3.5 py-2 text-xs font-mono focus:border-brand-red focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-brand-ink mb-1.5">
              WECOM_BOT_SECRET（机器人 Secret）
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={form.wecomBotSecret}
                onChange={(e) => setForm({ ...form, wecomBotSecret: e.target.value })}
                placeholder="请输入智能机器人 Secret"
                className="w-full rounded border border-brand-ink/15 pl-3.5 pr-9 py-2 text-xs font-mono focus:border-brand-red focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowSecret((prev) => !prev)}
                aria-label={showSecret ? '隐藏 Secret' : '显示 Secret'}
                className="absolute right-2.5 top-2 text-brand-muted hover:text-brand-ink"
              >
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-ink mb-1.5">
            WECOM_TARGET_ID（接收人 UserID 或群 ChatID，多个用英文逗号分隔）
          </label>
          <input
            type="text"
            value={form.wecomTargetId}
            onChange={(e) => setForm({ ...form, wecomTargetId: e.target.value })}
            placeholder="例如：YuZhanYu"
            className="w-full rounded border border-brand-ink/15 px-3.5 py-2 text-xs font-mono focus:border-brand-red focus:outline-none"
          />
        </div>
      </div>

      {/* 保存与测试按钮 */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onTestPush}
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-ink/20 bg-white px-5 py-2.5 text-sm font-semibold text-brand-ink hover:bg-brand-cream"
        >
          <Send className="h-4 w-4 text-brand-red" />
          <span>发送企微测试消息</span>
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-red px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-redDark disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? '正在保存...' : '保存通知配置'}</span>
        </button>
      </div>
    </form>
  );
}
