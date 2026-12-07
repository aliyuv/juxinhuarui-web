/**
 * 深度加密令牌模块（JWE: AES-256-GCM 认证加密 + HKDF-SHA256 密钥派生 + RBAC 角色与 tokenVersion）
 *
 * 安全设计说明：
 * 1. 使用 RFC 7516 JWE（alg: "dir", enc: "A256GCM"）而非明文 JWS（HS256），
 *    整个载荷为 256 位 AES-GCM 密文，即使令牌被截获也无法通过 Base64 解码查看任何字段。
 * 2. 严格校验签发者（iss）、受众（aud）、唯一令牌 ID（jti）、角色（SUPER_ADMIN / EDITOR）与过期时间（exp）。
 * 3. 内嵌 tokenVersion 与密码指纹（pwdSig）：修改密码、禁用账号或轮换密码后，旧令牌毫秒级全部作废。
 * 4. 拒绝旧版 HS256 等非 JWE 令牌，防御算法降级攻击。
 */
import crypto from 'node:crypto';
import { EncryptJWT, jwtDecrypt } from 'jose';
import type { AdminRole } from '@/repositories/admin-user.repository';

export const ADMIN_COOKIE_NAME = 'jxhr_admin_token';

const TOKEN_ISSUER = 'juxinhuarui-auth';
const TOKEN_AUDIENCE = 'juxinhuarui-admin';
const HKDF_SALT = 'juxinhuarui-jwe-salt-v2';
const HKDF_INFO = 'juxinhuarui-admin-session-a256gcm';

function getFallbackAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'jxhr2025!ChangeMe';
}

/**
 * 通过 HKDF-SHA256 派生标准 32 字节（256-bit）AES-256-GCM 加密密钥
 * 注意：在 Vercel 无服务器多实例环境下，所有实例必须派生出一致的密钥，
 * 因此未配 JWT_SECRET 时使用私有环境变量（DATABASE_URL + ADMIN_PASSWORD）确定性派生，
 * 既不泄露到源码，又彻底避免刷新页面时因跨实例密钥不同而被踢出登录！
 */
function deriveAes256Key(): Uint8Array {
  const envSecret = process.env.JWT_SECRET?.trim();
  let masterMaterial: string;

  if (envSecret && envSecret.length >= 16) {
    masterMaterial = envSecret;
  } else if (process.env.NODE_ENV === 'production') {
    const privateDbUrl = process.env.DATABASE_URL?.trim() || 'no-db-url';
    console.warn(
      '[Security] 提示：未显式配置 JWT_SECRET，已自动基于私有环境变量（DATABASE_URL + ADMIN_PASSWORD）派生稳定 256-bit 密钥。'
    );
    masterMaterial = `${privateDbUrl}::${getFallbackAdminPassword()}`;
  } else {
    masterMaterial = `dev-local-only::${getFallbackAdminPassword()}`;
  }

  const derived = crypto.hkdfSync('sha256', masterMaterial, HKDF_SALT, HKDF_INFO, 32);
  return new Uint8Array(derived);
}

/** 计算密码指纹，支持环境变量改密后旧令牌即时失效 */
function computePasswordSignature(key: Uint8Array, passwordRef?: string): string {
  return crypto
    .createHmac('sha256', key)
    .update(passwordRef ?? getFallbackAdminPassword())
    .digest('hex')
    .slice(0, 24);
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface AdminTokenPayload {
  userId: number;
  username: string;
  role: AdminRole;
  tokenVersion: number;
  jti: string;
}

export interface SignAdminTokenInput {
  userId?: number;
  username: string;
  role?: AdminRole;
  tokenVersion?: number;
}

/** 签发 AES-256-GCM 深度加密的 JWE 管理员令牌（有效期 12 小时） */
export async function signAdminToken(
  input: string | SignAdminTokenInput
): Promise<string> {
  const normalized: Required<SignAdminTokenInput> =
    typeof input === 'string'
      ? { userId: 1, username: input, role: 'SUPER_ADMIN', tokenVersion: 1 }
      : {
          userId: input.userId ?? 1,
          username: input.username,
          role: input.role ?? 'SUPER_ADMIN',
          tokenVersion: input.tokenVersion ?? 1,
        };

  const key = deriveAes256Key();
  const jti = crypto.randomUUID();
  const pwdSig = computePasswordSignature(key);

  return new EncryptJWT({
    userId: normalized.userId,
    username: normalized.username,
    role: normalized.role,
    tokenVersion: normalized.tokenVersion,
    pwdSig,
  })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setIssuer(TOKEN_ISSUER)
    .setAudience(TOKEN_AUDIENCE)
    .setJti(jti)
    .setExpirationTime('12h')
    .encrypt(key);
}

/** 解密并严格校验 JWE 令牌；任何篡改、降级、过期或改密后均返回 null */
export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  if (!token || token.split('.').length !== 5) {
    return null;
  }

  try {
    const key = deriveAes256Key();
    const { payload, protectedHeader } = await jwtDecrypt(token, key, {
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
      contentEncryptionAlgorithms: ['A256GCM'],
      keyManagementAlgorithms: ['dir'],
    });

    if (protectedHeader.alg !== 'dir' || protectedHeader.enc !== 'A256GCM') {
      return null;
    }

    const validRole = payload.role === 'SUPER_ADMIN' || payload.role === 'EDITOR';
    if (
      typeof payload.userId !== 'number' ||
      typeof payload.username !== 'string' ||
      !validRole ||
      typeof payload.tokenVersion !== 'number' ||
      typeof payload.jti !== 'string' ||
      typeof payload.pwdSig !== 'string'
    ) {
      return null;
    }

    const expectedPwdSig = computePasswordSignature(key);
    if (!timingSafeEqualStr(payload.pwdSig, expectedPwdSig)) {
      return null;
    }

    return {
      userId: payload.userId,
      username: payload.username,
      role: payload.role as AdminRole,
      tokenVersion: payload.tokenVersion,
      jti: payload.jti,
    };
  } catch {
    return null;
  }
}
