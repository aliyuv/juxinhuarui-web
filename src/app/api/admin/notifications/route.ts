/**
 * 企微与 Webhook 通知配置管理接口 /api/admin/notifications（仅限管理员）
 * - GET:   读取当前生效的通知配置（数据库优先，回退 .env）
 * - PATCH: 保存新的配置到数据库，并在常驻 Node 环境下自动热重连企业微信智能机器人
 */
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { settingService } from '@/services/setting.service';
import { reconnectWeComAiBot } from '@/services/wecom-aibot.service';

export async function GET() {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const data = await settingService.getNotificationSettings();
  return NextResponse.json({ data });
}

export async function PATCH(req: NextRequest) {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const result = await settingService.saveNotificationSettings(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    // 非 Vercel 常驻环境下，保存新 BotID/Secret 后自动热重连企业微信长连接
    if (process.env.VERCEL !== '1') {
      void reconnectWeComAiBot();
    }

    return NextResponse.json({
      data: result.data,
      message: '企业微信通知配置已保存并立即生效！',
    });
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}
