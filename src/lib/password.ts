/**
 * 密码安全哈希与强度校验模块（基于 Node.js 原生 scrypt + 随机盐）
 *
 * 相比明文或 MD5/SHA256：
 * - scrypt 属于内存困难型密钥派生函数（Memory-Hard KDF），可有效抵御 GPU/ASIC 离线暴力破解；
 * - 每个密码独立生成 16 字节随机盐，彻底杜绝彩虹表攻击；
 * - 比对时使用 crypto.timingSafeEqual 防止计时侧信道攻击。
 */
import crypto from 'node:crypto';

const SCRYPT_KEYLEN = 64;

/** 生成 scrypt$salt$hash 格式的不可逆密码哈希 */
export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

/** 恒定时间校验明文密码与存储的 scrypt 哈希是否匹配 */
export function verifyPassword(plainPassword: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derived = crypto.scryptSync(plainPassword, salt, SCRYPT_KEYLEN);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * 强密码策略校验：
 * - 长度至少 10 位
 * - 必须同时包含字母与数字（建议再含大小写与符号）
 */
export function validatePasswordStrength(password: string): { ok: boolean; error?: string } {
  if (password.length < 10) {
    return { ok: false, error: '密码长度至少需要 10 位字符' };
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return { ok: false, error: '密码必须同时包含字母和数字（建议搭配大小写与特殊符号）' };
  }
  return { ok: true };
}
