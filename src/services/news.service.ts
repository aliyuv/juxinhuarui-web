/**
 * 新闻动态业务逻辑层（Service）
 */
import { newsSchema } from '@/lib/validators';
import { newsRepository } from '@/repositories/news.repository';

export const newsService = {
  listNews(options?: { includeUnpublished?: boolean; limit?: number }) {
    return newsRepository.findMany(options);
  },

  getArticleBySlug(slug: string) {
    return newsRepository.findBySlug(slug);
  },

  async createArticle(rawInput: unknown) {
    const parsed = newsSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '文章参数有误',
      };
    }

    const existing = await newsRepository.findBySlug(parsed.data.slug);
    if (existing) {
      return { ok: false as const, status: 409, error: '该文章 URL 标识已存在，请更换' };
    }

    const article = await newsRepository.create(parsed.data);
    return { ok: true as const, status: 201, data: article };
  },

  async updateArticle(id: number, rawInput: unknown) {
    const parsed = newsSchema.partial().safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '文章参数有误',
      };
    }
    try {
      const updated = await newsRepository.updateById(id, parsed.data);
      return { ok: true as const, status: 200, data: updated };
    } catch {
      return { ok: false as const, status: 404, error: '文章不存在或更新失败' };
    }
  },

  deleteArticle(id: number) {
    return newsRepository.deleteById(id);
  },
};
