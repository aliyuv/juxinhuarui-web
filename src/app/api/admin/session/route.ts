/**
 * 管理员/编辑员会话检查接口 GET /api/admin/session
 * 返回当前登录用户角色（SUPER_ADMIN / EDITOR），供前端按角色精准展示功能。
 */
import { NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';

export async function GET() {
  const user = await authService.requireAdmin();
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      userId: user.userId,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    },
  });
}
