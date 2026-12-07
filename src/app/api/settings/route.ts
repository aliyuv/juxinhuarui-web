/**
 * 站点动态配置接口 /api/settings
 * - GET:   公开读取当前站点联系方式、核心数据与 FAQ
 * - PATCH: 仅限管理员保存配置修改
 */
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { settingService } from '@/services/setting.service';

export async function GET() {
  const data = await settingService.getSiteSettings();
  return NextResponse.json({ data });
}

export async function PATCH(req: NextRequest) {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const result = await settingService.saveSiteSettings(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ data: result.data, message: '站点配置已保存并立即生效！' });
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}
