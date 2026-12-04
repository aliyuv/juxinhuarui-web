/**
 * 单篇新闻删除接口 /api/news/[id]（仅限管理员）
 */
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { newsService } from '@/services/news.service';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作' }, { status: 401 });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: '无效的文章 ID' }, { status: 400 });
  }

  try {
    await newsService.deleteArticle(numId);
    return NextResponse.json({ message: '文章已删除' });
  } catch {
    return NextResponse.json({ error: '文章不存在' }, { status: 404 });
  }
}
