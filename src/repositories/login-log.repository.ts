/**
 * 后台登录审计日志数据访问层（Repository）
 */
import { prisma } from '@/lib/prisma';

export const loginLogRepository = {
  create(data: {
    username: string;
    role?: string | null;
    success: boolean;
    reason?: string;
    ip: string;
    userAgent?: string | null;
  }) {
    return prisma.loginLog.create({
      data: {
        username: data.username,
        role: data.role ?? null,
        success: data.success,
        reason: data.reason ?? null,
        ip: data.ip,
        userAgent: data.userAgent ?? null,
      },
    });
  },

  findRecent(limit = 100) {
    return prisma.loginLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  },
};
