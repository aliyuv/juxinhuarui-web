/**
 * 留资实时通知服务（统一调度出口）
 * 从数据库读取后台配置的通知参数（未配置时回退 .env）：
 * 1. 企业微信群机器人 / 钉钉 / 飞书 HTTP Webhook（Vercel & 云服务器全平台通用）
 * 2. 企业微信智能机器人 WebSocket 长连接（云服务器/Docker 常驻模式）
 */
import type { Lead } from '@prisma/client';
import { settingService } from '@/services/setting.service';
import { pushLeadToWeComAiBot } from '@/services/wecom-aibot.service';

const TYPE_LABELS: Record<string, string> = {
  OEM_SAMPLE: '🏭 B2B 供应链 / 试样与贴牌咨询',
  FRANCHISE: '🔥 俏八妹第三代地摊火锅加盟申请',
  CONTACT: '💬 官网综合商务咨询',
};

export async function notifyLeadViaWebhook(lead: Lead): Promise<boolean> {
  // 渠道 1：企业微信智能机器人长连接（非 Vercel 环境生效）
  const wecomOk = await pushLeadToWeComAiBot(lead);

  // 渠道 2：企业微信群机器人 / 通用 HTTP Webhook（优先读后台配置，回退 .env）
  let webhookOk = false;
  const cfg = await settingService.getNotificationSettings();
  const webhookUrl = cfg.webhookUrl.trim();

  if (webhookUrl) {
    const location = [lead.province, lead.city, lead.district].filter(Boolean).join(' / ');
    const markdownLines = [
      `### 🔔 聚鑫华睿官网 · 新客户预约通知`,
      `> **线索类型**：${TYPE_LABELS[lead.type] ?? lead.type}`,
      `- **客户姓名**：${lead.name}`,
      `- **联系电话**：**${lead.phone}**`,
      lead.company ? `- **公司/品牌**：${lead.company}` : null,
      location ? `- **意向区域**：${location}` : null,
      lead.productInterest ? `- **意向产品**：${lead.productInterest}` : null,
      lead.message ? `- **需求备注**：${lead.message}` : null,
      `- **提交时间**：${new Date(lead.createdAt).toLocaleString('zh-CN')}`,
    ].filter(Boolean);

    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msgtype: 'markdown',
          markdown: { content: markdownLines.join('\n') },
        }),
      });
      webhookOk = res.ok;
    } catch (err) {
      console.warn('[WebhookService] HTTP Webhook 推送失败（不影响数据入库）:', err);
    }
  }

  return wecomOk || webhookOk;
}
