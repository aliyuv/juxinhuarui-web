/**
 * 后台账号管理接口 /api/admin/users（仅限超级管理员）
 * - GET:  查看所有管理员与编辑员列表
 * - POST: 创建新编辑员或超级管理员（强密码校验 + scrypt 哈希）
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { hashPassword, validatePasswordStrength } from '@/lib/password';
import { adminUserRepository } from '@/repositories/admin-user.repository';
import { authService } from '@/services/auth.service';

const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, '用户名至少3个字符')
    .max(30, '用户名不能超过30个字符')
    .regex(/^[a-zA-Z0-9_-]+$/, '用户名仅支持字母、数字、下划线和连字符'),
  displayName: z.string().trim().min(1, '请输入显示名称').max(40),
  role: z.enum(['SUPER_ADMIN', 'EDITOR']),
  password: z.string().min(1, '请设置初始密码'),
});

export async function GET() {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const users = await adminUserRepository.findMany();
  return NextResponse.json({ data: users });
}

export async function POST(req: NextRequest) {
  const auth = await authService.requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || '参数无效' },
        { status: 400 }
      );
    }

    const strength = validatePasswordStrength(parsed.data.password);
    if (!strength.ok) {
      return NextResponse.json({ error: strength.error }, { status: 400 });
    }

    const exists = await adminUserRepository.findByUsername(parsed.data.username);
    if (exists) {
      return NextResponse.json({ error: '该用户名已存在，请更换' }, { status: 409 });
    }

    const created = await adminUserRepository.create({
      username: parsed.data.username,
      displayName: parsed.data.displayName,
      role: parsed.data.role,
      passwordHash: hashPassword(parsed.data.password),
    });

    return NextResponse.json(
      {
        data: {
          id: created.id,
          username: created.username,
          displayName: created.displayName,
          role: created.role,
          isActive: created.isActive,
          failedAttempts: created.failedAttempts,
          lockedUntil: created.lockedUntil,
          lastLoginAt: created.lastLoginAt,
          createdAt: created.createdAt,
        },
        message: '新账号创建成功！',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}
