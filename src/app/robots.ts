/**
 * 搜索引擎爬虫规则（/robots.txt）
 * 允许收录全站公开内容，屏蔽管理后台 /admin 与后端接口 /api/。
 */
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.SITE_URL || 'https://www.juxinhuarui.com').replace(/\/$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
