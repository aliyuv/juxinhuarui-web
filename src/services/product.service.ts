/**
 * 产品业务逻辑层（Service）
 */
import { productSchema } from '@/lib/validators';
import { productRepository } from '@/repositories/product.repository';

export const productService = {
  listProducts(filter?: { category?: string; featured?: boolean }) {
    return productRepository.findMany(filter);
  },

  getProductBySlug(slug: string) {
    return productRepository.findBySlug(slug);
  },

  async createProduct(rawInput: unknown) {
    const parsed = productSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '产品参数有误',
      };
    }

    const existing = await productRepository.findBySlug(parsed.data.slug);
    if (existing) {
      return { ok: false as const, status: 409, error: '该 URL 标识（slug）已存在，请更换' };
    }

    const product = await productRepository.create(parsed.data);
    return { ok: true as const, status: 201, data: product };
  },

  async updateProduct(id: number, rawInput: unknown) {
    const parsed = productSchema.partial().safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '产品参数有误',
      };
    }
    try {
      const updated = await productRepository.updateById(id, parsed.data);
      return { ok: true as const, status: 200, data: updated };
    } catch {
      return { ok: false as const, status: 404, error: '产品不存在或更新失败' };
    }
  },

  deleteProduct(id: number) {
    return productRepository.deleteById(id);
  },
};
