/**
 * 单个俏八妹门店编辑与删除接口 /api/stores/[id]（仅限管理员）
 */
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { storeService } from '@/services/store.service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作' }, { status: 401 });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: '无效的门店 ID' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const result = await storeService.updateStore(numId, body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ data: result.data });
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}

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
    return NextResponse.json({ error: '无效的门店 ID' }, { status: 400 });
  }

  try {
    await storeService.deleteStore(numId);
    return NextResponse.json({ message: '门店已删除' });
  } catch {
    return NextResponse.json({ error: '门店不存在' }, { status: 404 });
  }
}
