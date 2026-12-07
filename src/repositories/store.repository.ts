/**
 * 俏八妹门店数据访问层（Repository）
 */
import { prisma } from '@/lib/prisma';
import type { StoreInput } from '@/lib/validators';

export const storeRepository = {
  findMany() {
    return prisma.store.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  },

  create(data: StoreInput) {
    return prisma.store.create({ data });
  },

  updateById(id: number, data: Partial<StoreInput>) {
    return prisma.store.update({ where: { id }, data });
  },

  deleteById(id: number) {
    return prisma.store.delete({ where: { id } });
  },
};
