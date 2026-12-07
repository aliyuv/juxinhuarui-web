/**
 * 站点动态配置数据访问层（Repository）
 */
import { prisma } from '@/lib/prisma';

export const settingRepository = {
  findAll() {
    return prisma.siteSetting.findMany();
  },

  upsert(key: string, value: string) {
    return prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  },
};
