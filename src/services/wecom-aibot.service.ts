/**
 * 企业微信智能机器人（WebSocket 长连接）与统一通知测试服务
 *
 * 升级后：
 * - 自动从数据库 SiteSetting（后台可视配置）读取 BotID / Secret / TargetID / WebhookURL，未填时回退 .env。
 * - 常驻服务器（Docker/ECS/本地）自动建立 WebSocket 长连接，且后台改完配置自动热重连。
 * - Vercel Serverless 环境优先通过企业微信群机器人 Webhook（HTTP POST）实现 100% 稳定推送。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Lead } from '@prisma/client';
import { WSClient } from '@wecom/aibot-node-sdk';
import { settingService } from '@/services/setting.service';

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const SUBSCRIBERS_FILE = path.join(DATA_DIR, 'wecom-subscribers.json');

const TYPE_LABELS: Record<string, string> = {
  OEM_SAMPLE: '🏭 B2B 供应链 / 试样与贴牌咨询',
  FRANCHISE: '🔥 俏八妹第三代地摊火锅加盟申请',
  CONTACT: '💬 官网综合商务咨询',
};

interface WeComBotGlobalState {
  client: WSClient | null;
  authenticated: boolean;
  connecting: boolean;
  activeBotId: string;
}

const globalForWeCom = globalThis as unknown as {
  wecomBotState?: WeComBotGlobalState;
};

function getState(): WeComBotGlobalState {
  if (!globalForWeCom.wecomBotState) {
    globalForWeCom.wecomBotState = {
      client: null,
      authenticated: false,
      connecting: false,
      activeBotId: '',
    };
  }
  return globalForWeCom.wecomBotState;
}

/** 读取所有已绑定的接收目标（后台配置/环境变量 + 企微发消息自动绑定的会话） */
export async function getWeComSubscribers(extraTargets?: string): Promise<string[]> {
  const ids = new Set<string>();

  const targetStr = extraTargets ?? (await settingService.getNotificationSettings()).wecomTargetId;
  targetStr
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((id) => ids.add(id));

  try {
    if (fs.existsSync(SUBSCRIBERS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, 'utf8'));
      if (Array.isArray(raw)) {
        raw.forEach((id) => {
          if (typeof id === 'string' && id.trim()) ids.add(id.trim());
        });
      }
    }
  } catch (err) {
    console.warn('[WeComAiBot] 读取订阅列表失败:', err);
  }

  return Array.from(ids);
}

function saveSubscriber(targetId: string, action: 'add' | 'remove') {
  if (process.env.VERCEL === '1') return;
  const current = new Set<string>();
  try {
    if (fs.existsSync(SUBSCRIBERS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, 'utf8'));
      if (Array.isArray(raw)) raw.forEach((id) => current.add(String(id)));
    }
  } catch {}

  if (action === 'add') current.add(targetId);
  else current.delete(targetId);

  fs.mkdirSync(path.dirname(SUBSCRIBERS_FILE), { recursive: true });
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(Array.from(current), null, 2), 'utf8');
}

/** 启动并维护企业微信智能机器人长连接（从数据库/环境变量读取配置） */
export async function initWeComAiBot() {
  if (process.env.VERCEL === '1') return null;

  const cfg = await settingService.getNotificationSettings();
  const botId = cfg.wecomBotId.trim();
  const secret = cfg.wecomBotSecret.trim();
  if (!botId || !secret) {
    return null;
  }

  const state = getState();
  if (state.client || state.connecting) {
    return state.client;
  }

  state.connecting = true;
  state.activeBotId = botId;
  const client = new WSClient({ botId, secret });
  state.client = client;

  client.on('authenticated', () => {
    state.authenticated = true;
    state.connecting = false;
    console.log('[WeComAiBot] ✅ 企业微信智能机器人长连接认证成功，随时可接收绑定与推送线索！');
  });

  client.on('disconnected', (reason) => {
    state.authenticated = false;
    console.warn('[WeComAiBot] 连接已断开，SDK 将自动重连:', reason);
  });

  client.on('error', (err) => {
    console.error('[WeComAiBot] 连接异常:', err?.message || err);
  });

  client.on('message.text', async (frame) => {
    const body = frame.body;
    if (!body) return;

    const text = (body.text?.content || '').trim();
    const targetId = body.chattype === 'group' && body.chatid ? body.chatid : body.from.userid;
    const targetLabel = body.chattype === 'group' ? '当前群聊' : '您的个人对话';
    const streamId = `reply-${Date.now()}`;

    try {
      if (text.includes('取消绑定') || text.includes('退订')) {
        saveSubscriber(targetId, 'remove');
        await client.replyStream(
          frame,
          streamId,
          `已为**${targetLabel}**取消聚鑫华睿官网线索通知。如需重新开启，发送「绑定」即可。`,
          true
        );
        return;
      }

      saveSubscriber(targetId, 'add');
      await client.replyStream(
        frame,
        streamId,
        [
          `### 🎉 已成功绑定「聚鑫华睿官网」实时线索通知！`,
          `> 接收会话：${targetLabel}（\`${targetId}\`）`,
          `- 官网新提交的试样、OEM 定制与加盟预约都会第一时间推送到这里。`,
        ].join('\n'),
        true
      );
    } catch (err) {
      console.error('[WeComAiBot] 回复绑定消息失败:', err);
    }
  });

  client.connect();
  return client;
}

/** 后台修改 BotID / Secret 后，断开旧连接并使用新配置热重连 */
export async function reconnectWeComAiBot() {
  const state = getState();
  if (state.client) {
    try {
      state.client.disconnect();
    } catch {}
    state.client = null;
    state.authenticated = false;
    state.connecting = false;
    state.activeBotId = '';
  }
  return initWeComAiBot();
}

/** 将官网新提交的客户线索推送至所有已绑定的企业微信智能机器人会话 */
export async function pushLeadToWeComAiBot(lead: Lead): Promise<boolean> {
  if (process.env.VERCEL === '1') return false;

  const cfg = await settingService.getNotificationSettings();
  if (!cfg.wecomBotId || !cfg.wecomBotSecret) return false;

  const client = await initWeComAiBot();
  const state = getState();
  const subscribers = await getWeComSubscribers(cfg.wecomTargetId);

  if (!client || !state.authenticated || subscribers.length === 0) {
    return false;
  }

  const location = [lead.province, lead.city, lead.district].filter(Boolean).join(' / ');
  const markdownContent = [
    `### 🔔 聚鑫华睿官网 · 新客户预约通知`,
    `> **线索类型**：${TYPE_LABELS[lead.type] ?? lead.type}`,
    `- **客户姓名**：${lead.name}`,
    `- **联系电话**：**${lead.phone}**`,
    lead.company ? `- **公司/品牌**：${lead.company}` : null,
    location ? `- **意向区域**：${location}` : null,
    lead.productInterest ? `- **意向产品**：${lead.productInterest}` : null,
    lead.message ? `- **需求备注**：${lead.message}` : null,
    `- **提交时间**：${new Date(lead.createdAt).toLocaleString('zh-CN')}`,
  ]
    .filter(Boolean)
    .join('\n');

  let anyOk = false;
  for (const targetId of subscribers) {
    try {
      await client.sendMessage(targetId, {
        msgtype: 'markdown',
        markdown: { content: markdownContent },
      });
      anyOk = true;
    } catch (err) {
      console.error(`[WeComAiBot] 推送至 ${targetId} 失败:`, err);
    }
  }
  return anyOk;
}

/** 获取当前通知通道状态（供后台顶部状态栏展示） */
export async function getWeComBotStatus() {
  const cfg = await settingService.getNotificationSettings();
  const hasWebhook = Boolean(cfg.webhookUrl.trim());
  const hasAiBot = Boolean(cfg.wecomBotId.trim() && cfg.wecomBotSecret.trim());
  const state = getState();
  const subscribers = await getWeComSubscribers(cfg.wecomTargetId);
  const isVercel = process.env.VERCEL === '1';

  return {
    isVercel,
    hasWebhook,
    configured: hasWebhook || hasAiBot,
    authenticated: hasWebhook || state.authenticated,
    modeLabel: hasWebhook
      ? '企微群机器人已就绪'
      : state.authenticated
        ? '智能机器人长连接在线'
        : isVercel && hasAiBot
          ? 'Vercel 请配群 Webhook'
          : '未配置通知',
    subscribers,
  };
}

/** 从管理后台一键发送企业微信测试通知（同时兼容 Vercel 群 Webhook 与服务器长连接） */
export async function sendWeComTestNotification(): Promise<{ ok: boolean; message: string }> {
  const cfg = await settingService.getNotificationSettings();
  const isVercel = process.env.VERCEL === '1';
  const results: string[] = [];

  // 通道 1：企业微信群机器人 / 通用 HTTP Webhook（Vercel & 云服务器 100% 通用）
  if (cfg.webhookUrl.trim()) {
    try {
      const res = await fetch(cfg.webhookUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msgtype: 'markdown',
          markdown: {
            content: [
              `### ✅ 聚鑫华睿官网后台 · 推送通道测试成功`,
              `> 发送时间：${new Date().toLocaleString('zh-CN')}`,
              `- 当前模式：企业微信群机器人 Webhook`,
              `- 官网所有新预约线索都将实时推送到此群！`,
            ].join('\n'),
          },
        }),
      });
      if (res.ok) {
        results.push('群机器人 Webhook 测试消息发送成功');
      } else {
        return { ok: false, message: `Webhook 返回异常状态码 HTTP ${res.status}，请核对链接是否正确` };
      }
    } catch (err) {
      return { ok: false, message: `Webhook 请求失败：${String(err)}` };
    }
  }

  // 通道 2：企业微信智能机器人长连接（仅非 Vercel 常驻服务器）
  if (!isVercel && cfg.wecomBotId.trim() && cfg.wecomBotSecret.trim()) {
    const state = getState();
    const subscribers = await getWeComSubscribers(cfg.wecomTargetId);
    if (state.client && state.authenticated && subscribers.length > 0) {
      const content = [
        `### ✅ 聚鑫华睿官网后台 · 企微智能机器人测试`,
        `> 测试时间：${new Date().toLocaleString('zh-CN')}`,
        `- 接收人：${subscribers.join('、')}`,
        `- 官网预约推送链路正常！`,
      ].join('\n');

      let sent = 0;
      for (const targetId of subscribers) {
        try {
          await state.client.sendMessage(targetId, { msgtype: 'markdown', markdown: { content } });
          sent++;
        } catch {}
      }
      if (sent > 0) results.push(`智能机器人已推送至 ${sent} 个会话`);
    }
  }

  if (results.length > 0) {
    return { ok: true, message: `✅ ${results.join('；')}` };
  }

  if (isVercel) {
    return {
      ok: false,
      message:
        'Vercel 环境下请点击「站点设置 & FAQ」，在「企业微信群机器人 Webhook」中填入群机器人链接并保存即可秒收！',
    };
  }

  return {
    ok: false,
    message:
      '尚未配置可用的企微推送通道，请点击「站点设置 & FAQ」填写群机器人 Webhook 或智能机器人 BotID/Secret 后保存。',
  };
}
