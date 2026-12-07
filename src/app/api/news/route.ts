/**
 * 新闻动态接口 /api/news
 */
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { newsService } from '@/services/news.service';

export async function GET() {
  const articles = await newsService.listNews();
  return NextResponse.json({ data: articles });
}

export async function POST(req: NextRequest) {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = await newsService.createArticle(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ data: result.data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}
