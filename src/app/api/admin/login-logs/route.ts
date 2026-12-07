/**
 * 登录审计日志查询接口 GET /api/admin/login-logs（仅限超级管理员）
 */
import { NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { loginLogRepository } from '@/repositories/login-log.repository';

export async function GET() {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const logs = await loginLogRepository.findRecent(100);
  return NextResponse.json({ data: logs });
}
