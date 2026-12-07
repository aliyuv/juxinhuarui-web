/**
 * 修改当前登录账号密码接口 POST /api/admin/change-password
 * 超级管理员与编辑员均可修改自己的密码；修改后 tokenVersion 自增，自动踢掉所有旧设备会话并签发新 JWE Cookie。
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ADMIN_COOKIE_NAME } from '@/lib/auth-token';
import { authService } from '@/services/auth.service';

const changePassSchema = z.object({
  currentPassword: z.string().min(1, '请输入当前旧密码'),
  newPassword: z.string().min(1, '请输入新密码'),
});

export async function POST(req: NextRequest) {
  const user = await authService.requireAdmin();
  if (!user) {
    return NextResponse.json({ error: '未登录或会话已过期' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = changePassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || '参数无效' },
        { status: 400 }
      );
    }

    const result = await authService.changeOwnPassword(
      user.userId,
      parsed.data.currentPassword,
      parsed.data.newPassword
    );
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const response = NextResponse.json({
      message: '密码修改成功，所有其他设备的旧会话已立即失效！',
    });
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
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}
