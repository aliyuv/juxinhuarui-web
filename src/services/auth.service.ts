/**
 * 管理后台身份认证服务（Service）
 * 读取环境变量中的管理员账密校验登录，并结合 Cookie 提供鉴权检查。
 */
import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, signAdminToken, verifyAdminToken } from '@/lib/auth-token';

export const authService = {
  /** 校验账号密码并签发 JWT */
  async login(username: string, password: string) {
    const expectedUser = process.env.ADMIN_USERNAME || 'admin';
    const expectedPass = process.env.ADMIN_PASSWORD || 'jxhr2025!ChangeMe';

    if (username !== expectedUser || password !== expectedPass) {
      return { ok: false as const, error: '管理员账号或密码错误' };
    }

    const token = await signAdminToken(username);
    return { ok: true as const, token };
  },

  /** 从当前请求的 HttpOnly Cookie 中校验管理员身份 */
  async requireAdmin() {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyAdminToken(token);
  },
};
