/**
 * 深度加密令牌模块（JWE: AES-256-GCM 认证加密 + HKDF-SHA256 密钥派生）
 *
 * 安全设计说明：
 * 1. 使用 RFC 7516 JWE（alg: "dir", enc: "A256GCM"）而非明文 JWS（HS256），
 *    整个载荷为 256 位 AES-GCM 密文，即使令牌被截获也无法通过 Base64 解码查看任何字段。
 * 2. 严格校验签发者（iss）、受众（aud）、唯一令牌 ID（jti）与过期时间（exp）。
 * 3. 内嵌管理员密码指纹（pwdSig）：一旦在环境变量中修改 ADMIN_PASSWORD，
 *    所有已签发的旧令牌会毫秒级全部失效（强制全端下线）。
 * 4. 拒绝旧版 HS256 等非 JWE 令牌，防御算法降级攻击。
 */
import crypto from 'node:crypto';
import { EncryptJWT, jwtDecrypt } from 'jose';

export const ADMIN_COOKIE_NAME = 'jxhr_admin_token';

const TOKEN_ISSUER = 'juxinhuarui-auth';
const TOKEN_AUDIENCE = 'juxinhuarui-admin';
const HKDF_SALT = 'juxinhuarui-jwe-salt-v2';
const HKDF_INFO = 'juxinhuarui-admin-session-a256gcm';

// 仅作为单进程兜底熵，防止生产环境漏配 JWT_SECRET 时使用公开硬编码密钥
const PROCESS_FALLBACK_ENTROPY = crypto.randomBytes(32).toString('hex');

function getCurrentAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'jxhr2025!ChangeMe';
}

/**
 * 通过 HKDF-SHA256 派生标准 32 字节（256-bit）AES-256-GCM 加密密钥
 */
function deriveAes256Key(): Uint8Array {
  const envSecret = process.env.JWT_SECRET?.trim();
  let masterMaterial: string;

  if (envSecret && envSecret.length >= 16) {
    masterMaterial = envSecret;
  } else if (process.env.NODE_ENV === 'production') {
    console.error(
      '[Security] 警告：生产环境未配置长度 >= 16 的 JWT_SECRET，已启用基于密码与进程熵的派生密钥！请尽快在环境变量中配置强 JWT_SECRET。'
    );
    masterMaterial = `${getCurrentAdminPassword()}::${PROCESS_FALLBACK_ENTROPY}`;
  } else {
    masterMaterial = `dev-local-only::${getCurrentAdminPassword()}`;
  }

  const derived = crypto.hkdfSync('sha256', masterMaterial, HKDF_SALT, HKDF_INFO, 32);
  return new Uint8Array(derived);
}

/** 计算当前管理员密码的不可逆 HMAC 指纹，用于改密后全端踢下线 */
function computePasswordSignature(key: Uint8Array): string {
  return crypto
    .createHmac('sha256', key)
    .update(getCurrentAdminPassword())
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
  username: string;
  role: 'admin';
  jti: string;
}

/** 签发 AES-256-GCM 深度加密的 JWE 管理员令牌（有效期 12 小时） */
export async function signAdminToken(username: string): Promise<string> {
  const key = deriveAes256Key();
  const jti = crypto.randomUUID();
  const pwdSig = computePasswordSignature(key);

  return new EncryptJWT({ username, role: 'admin', pwdSig })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setIssuer(TOKEN_ISSUER)
    .setAudience(TOKEN_AUDIENCE)
    .setJti(jti)
    .setExpirationTime('12h')
    .encrypt(key);
}

/** 解密并严格校验 JWE 管理员令牌；任何篡改、降级、过期或改密后均返回 null */
export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  // JWE Compact 格式严格为 5 段（header..iv.ciphertext.tag），直接拒绝 3 段明文 JWS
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

    if (
      typeof payload.username !== 'string' ||
      payload.role !== 'admin' ||
      typeof payload.jti !== 'string' ||
      typeof payload.pwdSig !== 'string'
    ) {
      return null;
    }

    // 校验密码指纹：若管理员已修改 ADMIN_PASSWORD，旧令牌立即失效
    const expectedPwdSig = computePasswordSignature(key);
    if (!timingSafeEqualStr(payload.pwdSig, expectedPwdSig)) {
      return null;
    }

    return {
      username: payload.username,
      role: 'admin',
      jti: payload.jti,
    };
  } catch {
    return null;
  }
}
