/**
 * 管理员会话检查接口 GET /api/admin/session
 */
import { NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';

export async function GET() {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, username: admin.username });
}
