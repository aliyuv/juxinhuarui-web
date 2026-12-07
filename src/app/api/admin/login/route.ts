/**
 * 管理员/编辑员登录接口 POST /api/admin/login
 * 集成：IP 限流 + 连续错 5 次锁定 15 分钟 + 登录审计日志 + AES-256-GCM JWE HttpOnly Cookie。
 */
import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '@/lib/auth-token';
import { checkRateLimit } from '@/lib/rate-limit';
import { adminLoginSchema } from '@/lib/validators';
import { authService } from '@/services/auth.service';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'local';
  const userAgent = req.headers.get('user-agent')?.slice(0, 220) || 'unknown';

  const rate = checkRateLimit(`admin-login:${clientIp}`, 12, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: '登录尝试过于频繁，请1分钟后再试' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || '参数无效' },
        { status: 400 }
      );
    }

    const result = await authService.login(parsed.data.username, parsed.data.password, {
      ip: clientIp,
      userAgent,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const response = NextResponse.json({ message: '登录成功', user: result.user });
    const isSecureCookie = process.env.COOKIE_SECURE === 'true' || process.env.VERCEL === '1';
    response.cookies.set(ADMIN_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: isSecureCookie,
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json({ error: '登录请求解析失败' }, { status: 400 });
  }
}
