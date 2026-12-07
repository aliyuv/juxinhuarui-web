/**
 * 单条线索管理接口 /api/leads/[id]（仅限管理员）
 * - PATCH:  更新跟进状态（NEW / CONTACTED / CLOSED）
 * - DELETE: 删除线索
 */
import { NextRequest, NextResponse } from 'next/server';
import { updateLeadStatusSchema } from '@/lib/validators';
import { authService } from '@/services/auth.service';
import { leadService } from '@/services/lead.service';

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
    return NextResponse.json({ error: '无效的线索 ID' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
  const parsed = updateLeadStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: '无效的状态值' }, { status: 400 });
  }

  try {
    const updated = await leadService.updateLead(numId, parsed.data);
    return NextResponse.json({ data: updated });
  } catch {
    return NextResponse.json({ error: '线索不存在或更新失败' }, { status: 404 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // 删除客户线索属于高危操作，仅限 SUPER_ADMIN（超级管理员）执行，防止编辑员误删或恶意删线索
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: '无效的线索 ID' }, { status: 400 });
  }

  try {
    await leadService.removeLead(numId);
    return NextResponse.json({ message: '删除成功' });
  } catch {
    return NextResponse.json({ error: '线索不存在' }, { status: 404 });
  }
}
