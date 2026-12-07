/**
 * 管理员登录接口 POST /api/admin/login
 * 校验成功后签发 HttpOnly Cookie，防止前端 XSS 读取令牌。
 */
import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '@/lib/auth-token';
import { checkRateLimit } from '@/lib/rate-limit';
import { adminLoginSchema } from '@/lib/validators';
import { authService } from '@/services/auth.service';

export async function POST(req: NextRequest) {
  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rate = checkRateLimit(`admin-login:${clientIp}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: '登录尝试过于频繁，请1分钟后再试' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || '参数无效' }, { status: 400 });
    }

    const result = await authService.login(parsed.data.username, parsed.data.password);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const response = NextResponse.json({ message: '登录成功', username: parsed.data.username });
    // Vercel 自带 HTTPS 或显式开启 COOKIE_SECURE=true 时启用 Secure Cookie
    const isSecureCookie = process.env.COOKIE_SECURE === 'true' || process.env.VERCEL === '1';
    response.cookies.set(ADMIN_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: isSecureCookie,
      path: '/',
      maxAge: 60 * 60 * 12, // 12小时（与 JWE 过期时间一致）
    });
    return response;
  } catch {
    return NextResponse.json({ error: '登录请求解析失败' }, { status: 400 });
  }
}
