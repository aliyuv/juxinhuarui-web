/**
 * Prisma 数据库客户端单例模块
 * 在 Next.js 开发模式下（热更新频繁），通过 globalThis 缓存 PrismaClient 实例，
 * 防止反复创建数据库连接导致连接数耗尽。
 */
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
