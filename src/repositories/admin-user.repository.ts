/**
 * 后台账号数据访问层（Repository）
 */
import { prisma } from '@/lib/prisma';

export type AdminRole = 'SUPER_ADMIN' | 'EDITOR';

export const adminUserRepository = {
  count() {
    return prisma.adminUser.count();
  },

  findMany() {
    return prisma.adminUser.findMany({
      orderBy: [{ role: 'desc' }, { id: 'asc' }],
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        isActive: true,
        failedAttempts: true,
        lockedUntil: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
  },

  findByUsername(username: string) {
    return prisma.adminUser.findUnique({ where: { username } });
  },

  findById(id: number) {
    return prisma.adminUser.findUnique({ where: { id } });
  },

  create(data: {
    username: string;
    displayName: string;
    role: AdminRole;
    passwordHash: string;
  }) {
    return prisma.adminUser.create({ data });
  },

  updateById(
    id: number,
    data: {
      displayName?: string;
      role?: AdminRole;
      passwordHash?: string;
      tokenVersion?: number | { increment: number };
      failedAttempts?: number;
      lockedUntil?: Date | null;
      isActive?: boolean;
      lastLoginAt?: Date;
    }
  ) {
    return prisma.adminUser.update({ where: { id }, data });
  },

  deleteById(id: number) {
    return prisma.adminUser.delete({ where: { id } });
  },
};
