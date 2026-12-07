/**
 * 企业微信通知状态查询与一键发测试消息接口 /api/admin/wecom-status（仅限管理员）
 */
import { NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { getWeComBotStatus, sendWeComTestNotification } from '@/services/wecom-aibot.service';

export async function GET() {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作' }, { status: 401 });
  }
  const status = await getWeComBotStatus();
  return NextResponse.json({ data: status });
}

export async function POST() {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作' }, { status: 401 });
  }
  const result = await sendWeComTestNotification();
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
