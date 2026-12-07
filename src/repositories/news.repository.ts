/**
 * 新闻动态数据访问层（Repository）
 */
import { prisma } from '@/lib/prisma';
import type { NewsInput } from '@/lib/validators';

export const newsRepository = {
  /** 获取新闻列表（前台默认仅查询已发布，后台可查询全部） */
  findMany(options?: { includeUnpublished?: boolean; limit?: number }) {
    return prisma.newsArticle.findMany({
      where: options?.includeUnpublished ? undefined : { isPublished: true },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      ...(options?.limit ? { take: options.limit } : {}),
    });
  },

  /** 按 slug 查询文章详情 */
  findBySlug(slug: string) {
    return prisma.newsArticle.findUnique({ where: { slug } });
  },

  /** 新增新闻文章 */
  create(data: NewsInput) {
    return prisma.newsArticle.create({
      data: {
        ...data,
        publishedAt: new Date(),
      },
    });
  },

  /** 更新新闻文章 */
  updateById(id: number, data: Partial<NewsInput>) {
    return prisma.newsArticle.update({ where: { id }, data });
  },

  /** 删除新闻文章 */
  deleteById(id: number) {
    return prisma.newsArticle.delete({ where: { id } });
  },
};
