/**
 * 管理员退出登录接口 POST /api/admin/logout
 */
import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '@/lib/auth-token';

export async function POST() {
  const response = NextResponse.json({ message: '已安全退出登录' });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
  return response;
}
