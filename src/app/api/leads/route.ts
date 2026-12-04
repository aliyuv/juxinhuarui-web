/**
 * 客户留资接口 /api/leads
 * - POST: 公开接口（带 IP 滑动窗口限流），用于接收 B2B 试样、OEM 贴牌、俏八妹加盟与商务咨询
 * - GET:  仅限管理员访问，返回线索列表
 */
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { authService } from '@/services/auth.service';
import { leadService } from '@/services/lead.service';

export async function POST(req: NextRequest) {
  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rate = checkRateLimit(`leads:${clientIp}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: '提交过于频繁，请稍后再试或直接致电 400-888-1156' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const result = await leadService.submitLead(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(
      { message: '提交成功，聚鑫华睿专属顾问将尽快与您联系！', data: result.data },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: '请求格式错误，请检查表单内容' }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未登录或会话已过期' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || undefined;
  const status = searchParams.get('status') || undefined;

  const leads = await leadService.listLeads({ type, status });
  return NextResponse.json({ data: leads });
}
