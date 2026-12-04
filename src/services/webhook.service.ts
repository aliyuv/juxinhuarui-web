/**
 * 留资实时通知服务（统一调度出口）
 * 同时支持两种通知渠道（均可在 .env 中按需开关，互不阻塞）：
 * 1. 企业微信智能机器人（长连接 WebSocket，配置 WECOM_BOT_ID + WECOM_BOT_SECRET）
 * 2. 通用 HTTP Webhook（兼容企业微信普通群机器人 / 钉钉 / 飞书，配置 WEBHOOK_URL）
 */
import type { Lead } from '@prisma/client';
import { pushLeadToWeComAiBot } from '@/services/wecom-aibot.service';

const TYPE_LABELS: Record<string, string> = {
  OEM_SAMPLE: '🏭 B2B 供应链 / 试样与贴牌咨询',
  FRANCHISE: '🔥 俏八妹第三代地摊火锅加盟申请',
  CONTACT: '💬 官网综合商务咨询',
};

export async function notifyLeadViaWebhook(lead: Lead): Promise<boolean> {
  // 渠道 1：企业微信智能机器人长连接推送
  const wecomOk = await pushLeadToWeComAiBot(lead);

  // 渠道 2：通用群机器人 Webhook（可选）
  let webhookOk = false;
  const webhookUrl = process.env.WEBHOOK_URL?.trim();
  if (webhookUrl) {
    const location = [lead.province, lead.city, lead.district].filter(Boolean).join(' / ');
    const contentLines = [
      `【聚鑫华睿官网 · 新客户线索】`,
      `类型：${TYPE_LABELS[lead.type] ?? lead.type}`,
      `姓名：${lead.name}`,
      `电话：${lead.phone}`,
      lead.company ? `公司/品牌：${lead.company}` : null,
      location ? `意向区域：${location}` : null,
      lead.productInterest ? `意向产品/方向：${lead.productInterest}` : null,
      lead.message ? `备注需求：${lead.message}` : null,
    ].filter(Boolean);

    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msgtype: 'text',
          text: { content: contentLines.join('\n') },
        }),
      });
      webhookOk = res.ok;
    } catch (err) {
      console.warn('[WebhookService] HTTP Webhook 推送失败（不影响数据入库）:', err);
    }
  }

  return wecomOk || webhookOk;
}
