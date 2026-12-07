/**
 * 单个后台账号管理接口 /api/admin/users/[id]（仅限超级管理员）
 * 支持：启用/禁用账号（自动令旧令牌失效）、解除锁定、重置强密码、删除账号（禁止删自己）。
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { hashPassword, validatePasswordStrength } from '@/lib/password';
import { adminUserRepository } from '@/repositories/admin-user.repository';
import { authService } from '@/services/auth.service';

const patchUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['SUPER_ADMIN', 'EDITOR']).optional(),
  unlock: z.boolean().optional(),
  newPassword: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: '无效的账号 ID' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: '参数无效' }, { status: 400 });
    }

    if (numId === auth.user.userId && parsed.data.isActive === false) {
      return NextResponse.json({ error: '不能禁用当前正在登录的超级管理员账号' }, { status: 400 });
    }

    const updateData: Parameters<typeof adminUserRepository.updateById>[1] = {};
    if (typeof parsed.data.isActive === 'boolean') {
      updateData.isActive = parsed.data.isActive;
      if (!parsed.data.isActive) {
        updateData.tokenVersion = { increment: 1 };
      }
    }
    if (parsed.data.role) {
      updateData.role = parsed.data.role;
      updateData.tokenVersion = { increment: 1 };
    }
    if (parsed.data.unlock) {
      updateData.failedAttempts = 0;
      updateData.lockedUntil = null;
    }
    if (parsed.data.newPassword) {
      const strength = validatePasswordStrength(parsed.data.newPassword);
      if (!strength.ok) {
        return NextResponse.json({ error: strength.error }, { status: 400 });
      }
      updateData.passwordHash = hashPassword(parsed.data.newPassword);
      updateData.tokenVersion = { increment: 1 };
      updateData.failedAttempts = 0;
      updateData.lockedUntil = null;
    }

    const updated = await adminUserRepository.updateById(numId, updateData);
    return NextResponse.json({
      data: {
        id: updated.id,
        username: updated.username,
        displayName: updated.displayName,
        role: updated.role,
        isActive: updated.isActive,
        failedAttempts: updated.failedAttempts,
        lockedUntil: updated.lockedUntil,
        lastLoginAt: updated.lastLoginAt,
        createdAt: updated.createdAt,
      },
      message: '账号安全设置已更新',
    });
  } catch {
    return NextResponse.json({ error: '账号不存在或更新失败' }, { status: 404 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: '无效的账号 ID' }, { status: 400 });
  }
  if (numId === auth.user.userId) {
    return NextResponse.json({ error: '不能删除当前正在登录的超级管理员账号' }, { status: 400 });
  }

  try {
    await adminUserRepository.deleteById(numId);
    return NextResponse.json({ message: '账号已删除' });
  } catch {
    return NextResponse.json({ error: '账号不存在' }, { status: 404 });
  }
}
