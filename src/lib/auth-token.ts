/**
 * JWT 令牌签发与验证模块（基于 jose，兼容 Edge 与 Node 运行时）
 * 用于管理后台（/admin）的无状态身份认证，令牌通过 HttpOnly Cookie 存储。
 */
import { SignJWT, jwtVerify } from 'jose';

export const ADMIN_COOKIE_NAME = 'jxhr_admin_token';

function getSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || 'juxinhuarui-dev-fallback-secret-key-at-least-32-chars';
  return new TextEncoder().encode(secret);
}

export interface AdminTokenPayload {
  username: string;
  role: 'admin';
}

/** 签发有效期 24 小时的管理员 JWT */
export async function signAdminToken(username: string): Promise<string> {
  return new SignJWT({ username, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getSecretKey());
}

/** 校验 JWT 并返回管理员载荷，校验失败返回 null */
export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.username === 'string' && payload.role === 'admin') {
      return { username: payload.username, role: 'admin' };
    }
    return null;
  } catch {
    return null;
  }
}
