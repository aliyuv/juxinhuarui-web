/**
 * 产品数据访问层（Repository）
 * 仅负责对 Product 表执行底层 CRUD 查询，不包含任何业务规则或 HTTP 逻辑。
 */
import { prisma } from '@/lib/prisma';
import type { ProductInput } from '@/lib/validators';

export const productRepository = {
  /** 获取所有产品（支持按分类筛选、首页推荐筛选） */
  findMany(filter?: { category?: string; featured?: boolean }) {
    return prisma.product.findMany({
      where: {
        ...(filter?.category && filter.category !== '全部' ? { category: filter.category } : {}),
        ...(typeof filter?.featured === 'boolean' ? { featured: filter.featured } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  },

  /** 按 slug 查询单个产品 */
  findBySlug(slug: string) {
    return prisma.product.findUnique({ where: { slug } });
  },

  /** 按 ID 查询单个产品 */
  findById(id: number) {
    return prisma.product.findUnique({ where: { id } });
  },

  /** 创建产品 */
  create(data: ProductInput) {
    return prisma.product.create({ data });
  },

  /** 更新产品 */
  updateById(id: number, data: Partial<ProductInput>) {
    return prisma.product.update({ where: { id }, data });
  },

  /** 删除产品 */
  deleteById(id: number) {
    return prisma.product.delete({ where: { id } });
  },
};
