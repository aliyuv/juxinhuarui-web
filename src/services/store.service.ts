/**
 * 俏八妹门店业务逻辑层（Service）
 */
import { storeSchema } from '@/lib/validators';
import { storeRepository } from '@/repositories/store.repository';

export const storeService = {
  listStores() {
    return storeRepository.findMany();
  },

  async createStore(rawInput: unknown) {
    const parsed = storeSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '门店参数有误',
      };
    }
    const created = await storeRepository.create(parsed.data);
    return { ok: true as const, status: 201, data: created };
  },

  async updateStore(id: number, rawInput: unknown) {
    const parsed = storeSchema.partial().safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '门店参数有误',
      };
    }
    try {
      const updated = await storeRepository.updateById(id, parsed.data);
      return { ok: true as const, status: 200, data: updated };
    } catch {
      return { ok: false as const, status: 404, error: '门店不存在或更新失败' };
    }
  },

  deleteStore(id: number) {
    return storeRepository.deleteById(id);
  },
};
