/**
 * 健康检查接口 GET /api/health
 * 用于运维监控、容器探针及自动化测试验证后端服务与数据库连接状态。
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { status: 'error', database: 'disconnected', message: String(err) },
      { status: 500 }
    );
  }
}
