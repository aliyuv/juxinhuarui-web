/**
 * 俏八妹门店数据访问层（Repository）
 */
import { prisma } from '@/lib/prisma';

export const storeRepository = {
  findMany() {
    return prisma.store.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  },
};
