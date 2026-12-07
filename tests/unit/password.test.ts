/**
 * 单元测试：scrypt 随机盐密码哈希与强密码策略（src/lib/password.ts）
 */
import { describe, expect, it } from 'vitest';
import { hashPassword, validatePasswordStrength, verifyPassword } from '@/lib/password';

describe('scrypt 密码安全模块', () => {
  it('相同明文每次生成的随机盐哈希应当不同，且均能正确校验', () => {
    const h1 = hashPassword('StrongPass#2026');
    const h2 = hashPassword('StrongPass#2026');

    expect(h1.startsWith('scrypt$')).toBe(true);
    expect(h1).not.toBe(h2);
    expect(verifyPassword('StrongPass#2026', h1)).toBe(true);
    expect(verifyPassword('StrongPass#2026', h2)).toBe(true);
    expect(verifyPassword('WrongPass#2026', h1)).toBe(false);
  });

  it('应当拦截短密码与纯数字弱密码，放行 >=10 位字母+数字强密码', () => {
    expect(validatePasswordStrength('abc123').ok).toBe(false);
    expect(validatePasswordStrength('123456789012').ok).toBe(false);
    expect(validatePasswordStrength('Jxhr@2026Strong').ok).toBe(true);
  });
});
