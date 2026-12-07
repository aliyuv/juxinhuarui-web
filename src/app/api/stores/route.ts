/**
 * 俏八妹门店列表与新增接口 /api/stores
 */
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { storeService } from '@/services/store.service';

export async function GET() {
  const stores = await storeService.listStores();
  return NextResponse.json({ data: stores });
}

export async function POST(req: NextRequest) {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = await storeService.createStore(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ data: result.data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}
