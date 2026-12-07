/**
 * 企业微信通知状态查询与一键发测试消息接口 /api/admin/wecom-status（仅限管理员）
 */
import { NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { getWeComBotStatus, sendWeComTestNotification } from '@/services/wecom-aibot.service';

export async function GET() {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const status = await getWeComBotStatus();
  return NextResponse.json({ data: status });
}

export async function POST() {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const result = await sendWeComTestNotification();
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
