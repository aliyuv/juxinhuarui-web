/**
 * 后台身份认证、双角色 RBAC 鉴权与登录审计服务（Service）
 *
 * 角色体系：
 * - SUPER_ADMIN（超级管理员）：全部权限（含企微通知配置、站点设置、账号管理、登录日志、删除线索）
 * - EDITOR（编辑员）：仅限日常运营（查看/跟进/导出线索、产品/新闻/门店管理、上传图片），禁止高危配置与删线索
 *
 * 账号安全：
 * - scrypt 随机盐不可逆哈希存储密码
 * - 连续输错 5 次自动锁定 15 分钟
 * - 全量记录登录成功/失败/锁定审计日志（IP + 设备 UA）
 * - 改密/禁用账号自增 tokenVersion，令旧 JWE 令牌毫秒级失效
 */
import { cookies } from 'next/headers';
import {
  ADMIN_COOKIE_NAME,
  signAdminToken,
  verifyAdminToken,
  type AdminTokenPayload,
} from '@/lib/auth-token';
import { hashPassword, validatePasswordStrength, verifyPassword } from '@/lib/password';
import { adminUserRepository, type AdminRole } from '@/repositories/admin-user.repository';
import { loginLogRepository } from '@/repositories/login-log.repository';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 连续输错 5 次锁定 15 分钟

/** 确保数据库至少存在初始超级管理员（admin）与默认编辑员（editor） */
export async function ensureInitialAdminUsers() {
  const count = await adminUserRepository.count();
  if (count > 0) return;

  const defaultAdminUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const defaultAdminPass = process.env.ADMIN_PASSWORD || 'jxhr2025!ChangeMe';
  const defaultEditorPass = process.env.EDITOR_PASSWORD || 'Editor2025!Pass';

  await adminUserRepository.create({
    username: defaultAdminUser,
    displayName: '超级管理员',
    role: 'SUPER_ADMIN',
    passwordHash: hashPassword(defaultAdminPass),
  });

  await adminUserRepository.create({
    username: 'editor',
    displayName: '内容编辑员',
    role: 'EDITOR',
    passwordHash: hashPassword(defaultEditorPass),
  });
}

export interface AuthSessionUser extends AdminTokenPayload {
  displayName: string;
}

export const authService = {
  /** 登录校验 + 失败锁定 + 写入登录审计日志 */
  async login(
    username: string,
    password: string,
    meta: { ip: string; userAgent?: string | null } = { ip: 'unknown' }
  ) {
    await ensureInitialAdminUsers();

    const user = await adminUserRepository.findByUsername(username);
    if (!user) {
      await loginLogRepository.create({
        username,
        success: false,
        reason: '账号不存在',
        ip: meta.ip,
        userAgent: meta.userAgent,
      });
      return { ok: false as const, status: 401, error: '账号或密码错误' };
    }

    if (!user.isActive) {
      await loginLogRepository.create({
        username,
        role: user.role,
        success: false,
        reason: '账号已被禁用',
        ip: meta.ip,
        userAgent: meta.userAgent,
      });
      return { ok: false as const, status: 403, error: '该账号已被管理员禁用，请联系超级管理员' };
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      const minutesLeft = Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60_000);
      await loginLogRepository.create({
        username,
        role: user.role,
        success: false,
        reason: `账号锁定中（剩余约 ${minutesLeft} 分钟）`,
        ip: meta.ip,
        userAgent: meta.userAgent,
      });
      return {
        ok: false as const,
        status: 423,
        error: `连续输错密码次数过多，账号已锁定，请 ${minutesLeft} 分钟后再试`,
      };
    }

    const passwordMatched = verifyPassword(password, user.passwordHash);
    if (!passwordMatched) {
      const nextAttempts = user.failedAttempts + 1;
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
      await adminUserRepository.updateById(user.id, {
        failedAttempts: nextAttempts,
        lockedUntil: shouldLock ? new Date(now.getTime() + LOCK_DURATION_MS) : null,
      });

      await loginLogRepository.create({
        username,
        role: user.role,
        success: false,
        reason: shouldLock
          ? `密码错误第 ${nextAttempts} 次，已自动锁定 15 分钟`
          : `密码错误（第 ${nextAttempts}/${MAX_FAILED_ATTEMPTS} 次）`,
        ip: meta.ip,
        userAgent: meta.userAgent,
      });

      return {
        ok: false as const,
        status: shouldLock ? 423 : 401,
        error: shouldLock
          ? '连续输错密码 5 次，账号已自动锁定 15 分钟'
          : `账号或密码错误（再错 ${MAX_FAILED_ATTEMPTS - nextAttempts} 次将临时锁定）`,
      };
    }

    // 登录成功：清零错误计数、记录登录时间并写入成功日志
    await adminUserRepository.updateById(user.id, {
      failedAttempts: 0,
      lockedUntil: null,
      lastLoginAt: now,
    });

    await loginLogRepository.create({
      username: user.username,
      role: user.role,
      success: true,
      reason: '登录成功',
      ip: meta.ip,
      userAgent: meta.userAgent,
    });

    const token = await signAdminToken({
      userId: user.id,
      username: user.username,
      role: user.role as AdminRole,
      tokenVersion: user.tokenVersion,
    });

    return {
      ok: true as const,
      token,
      user: {
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role as AdminRole,
      },
    };
  },

  /**
   * 校验当前请求是否具备有效登录态（SUPER_ADMIN 或 EDITOR 均可通过），
   * 并实时核对数据库中的 isActive 与 tokenVersion（改密或禁用立即踢下线）。
   */
  async requireAdmin(): Promise<AuthSessionUser | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyAdminToken(token);
    if (!payload) return null;

    const dbUser = await adminUserRepository.findById(payload.userId);
    if (!dbUser || !dbUser.isActive || dbUser.tokenVersion !== payload.tokenVersion) {
      return null;
    }

    return {
      ...payload,
      role: dbUser.role as AdminRole,
      displayName: dbUser.displayName,
    };
  },

  /** 严格校验：仅允许 SUPER_ADMIN（超级管理员）执行高危操作 */
  async requireSuperAdmin(): Promise<
    | { ok: true; user: AuthSessionUser }
    | { ok: false; status: 401 | 403; error: string }
  > {
    const user = await this.requireAdmin();
    if (!user) {
      return { ok: false, status: 401, error: '未登录或会话已过期' };
    }
    if (user.role !== 'SUPER_ADMIN') {
      return { ok: false, status: 403, error: '权限不足：此操作仅限「超级管理员」执行' };
    }
    return { ok: true, user };
  },

  /** 已登录用户修改自己的密码（校验旧密码 + 强密码策略 + tokenVersion 自增） */
  async changeOwnPassword(userId: number, currentPassword: string, newPassword: string) {
    const strength = validatePasswordStrength(newPassword);
    if (!strength.ok) {
      return { ok: false as const, status: 400, error: strength.error! };
    }

    const user = await adminUserRepository.findById(userId);
    if (!user || !user.isActive) {
      return { ok: false as const, status: 404, error: '账号不存在' };
    }

    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return { ok: false as const, status: 400, error: '当前旧密码输入不正确' };
    }

    const updated = await adminUserRepository.updateById(user.id, {
      passwordHash: hashPassword(newPassword),
      tokenVersion: { increment: 1 },
    });

    // 为当前会话签发新 JWE，其他旧设备令牌因 tokenVersion 不匹配自动失效
    const newToken = await signAdminToken({
      userId: updated.id,
      username: updated.username,
      role: updated.role as AdminRole,
      tokenVersion: updated.tokenVersion,
    });

    return { ok: true as const, token: newToken };
  },
};
