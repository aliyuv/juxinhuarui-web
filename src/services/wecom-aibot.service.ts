/**
 * 企业微信智能机器人（WebSocket 长连接模式）通知服务
 *
 * 特点：
 * 1. 基于官方 @wecom/aibot-node-sdk 建立长连接，无需公网 IP 与域名即可本地/内网运行。
 * 2. 支持“发一句话自动绑定”：在企业微信单聊给机器人发送“绑定”（或在群里 @机器人 发送“绑定”），
 *    机器人会自动记录您的 userid / chatid 到本地 prisma/wecom-subscribers.json，之后所有官网预约实时推送。
 * 3. 也支持在 .env 中通过 WECOM_TARGET_ID 手动配置接收人。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Lead } from '@prisma/client';
import { WSClient } from '@wecom/aibot-node-sdk';

// 将动态绑定文件保存到持久化数据目录（Docker 下挂载为 /app/data 独立数据卷，重建容器不丢失）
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
    };
  }
  return globalForWeCom.wecomBotState;
}

/** 读取所有已绑定的接收目标（.env 手动配置 + 企微发消息自动绑定的会话） */
export function getWeComSubscribers(): string[] {
  const ids = new Set<string>();

  const envTargets = process.env.WECOM_TARGET_ID?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  envTargets?.forEach((id) => ids.add(id));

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

/** 启动并维护企业微信智能机器人长连接（单例防重复） */
export function initWeComAiBot() {
  const botId = process.env.WECOM_BOT_ID?.trim();
  const secret = process.env.WECOM_BOT_SECRET?.trim();
  if (!botId || !secret) {
    return null;
  }

  const state = getState();
  if (state.client || state.connecting) {
    return state.client;
  }

  state.connecting = true;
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

  // 监听用户在企业微信发给机器人的文本消息，实现“发一句绑定即可接收通知”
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

      if (text.includes('测试')) {
        saveSubscriber(targetId, 'add');
        await client.replyStream(
          frame,
          streamId,
          [
            `### ✅ 聚鑫华睿官网 · 推送通道测试成功`,
            `> 当前接收目标：${targetLabel}（\`${targetId}\`）`,
            `- **测试状态**：长连接正常，官网新预约将秒级送达此处`,
            `- 发送「取消绑定」可随时关闭通知`,
          ].join('\n'),
          true
        );
        return;
      }

      // 默认：发送“绑定”或任意首次问候消息，均自动绑定并友好回复
      saveSubscriber(targetId, 'add');
      await client.replyStream(
        frame,
        streamId,
        [
          `### 🎉 已成功绑定「聚鑫华睿官网」实时线索通知！`,
          `> 接收会话：${targetLabel}（\`${targetId}\`）`,
          ``,
          `此后只要有客户在官网提交：`,
          `- **B2B 供应链试样 / OEM 贴牌咨询**`,
          `- **俏八妹第三代地摊火锅加盟预约**`,
          `- **官网综合商务留言**`,
          ``,
          `我都会第一时间把客户姓名、电话、需求推送到这里。回复「测试」可测试推送，回复「取消绑定」可关闭。`,
        ].join('\n'),
        true
      );
      console.log(`[WeComAiBot] 已自动绑定接收目标: ${targetId} (${body.chattype})`);
    } catch (err) {
      console.error('[WeComAiBot] 回复绑定消息失败:', err);
    }
  });

  client.connect();
  return client;
}

/** 将官网新提交的客户线索格式化为 Markdown 并推送至所有已绑定的企业微信会话 */
export async function pushLeadToWeComAiBot(lead: Lead): Promise<boolean> {
  const botId = process.env.WECOM_BOT_ID?.trim();
  const secret = process.env.WECOM_BOT_SECRET?.trim();
  if (!botId || !secret) {
    return false;
  }

  const client = initWeComAiBot();
  const state = getState();
  const subscribers = getWeComSubscribers();

  if (!client || !state.authenticated) {
    console.warn('[WeComAiBot] 机器人尚未完成长连接认证，本次跳过推送（线索已安全入库）。');
    return false;
  }

  if (subscribers.length === 0) {
    console.warn('[WeComAiBot] 尚未绑定任何接收人：请在企业微信里给机器人发送“绑定”即可自动开启推送！');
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
      console.log(`[WeComAiBot] ✅ 线索 #${lead.id} 已成功推送至企业微信会话: ${targetId}`);
    } catch (err) {
      console.error(`[WeComAiBot] 推送至 ${targetId} 失败:`, err);
    }
  }
  return anyOk;
}

/** 获取当前企业微信智能机器人在线状态与已绑定接收人（供后台状态栏展示） */
export function getWeComBotStatus() {
  const configured = Boolean(process.env.WECOM_BOT_ID?.trim() && process.env.WECOM_BOT_SECRET?.trim());
  const state = getState();
  return {
    configured,
    authenticated: state.authenticated,
    subscribers: getWeComSubscribers(),
  };
}

/** 从管理后台手动发送一条企业微信测试通知，验证实时推送链路 */
export async function sendWeComTestNotification(): Promise<{ ok: boolean; message: string }> {
  const status = getWeComBotStatus();
  if (!status.configured) {
    return { ok: false, message: '尚未在 .env 中配置 WECOM_BOT_ID 与 WECOM_BOT_SECRET' };
  }
  if (!status.authenticated) {
    return { ok: false, message: '企业微信机器人长连接尚未认证在线，请检查 BotID/Secret' };
  }
  if (status.subscribers.length === 0) {
    return { ok: false, message: '尚未绑定接收人，请在企微给机器人发一句“绑定”或在 .env 配置 WECOM_TARGET_ID' };
  }

  const client = getState().client;
  if (!client) return { ok: false, message: '客户端未初始化' };

  const content = [
    `### ✅ 聚鑫华睿官网后台 · 企微推送测试`,
    `> 测试时间：${new Date().toLocaleString('zh-CN')}`,
    `- 当前绑定接收人：${status.subscribers.join('、')}`,
    `- 官网预约推送链路正常！`,
  ].join('\n');

  let sent = 0;
  for (const targetId of status.subscribers) {
    try {
      await client.sendMessage(targetId, { msgtype: 'markdown', markdown: { content } });
      sent++;
    } catch (err) {
      console.error(`[WeComAiBot] 测试消息发送至 ${targetId} 失败:`, err);
    }
  }
  return sent > 0
    ? { ok: true, message: `测试消息已成功发送给 ${sent} 个接收会话` }
    : { ok: false, message: '测试消息发送失败，请查看服务端日志' };
}
