/**
 * 密码学与严格鉴权安全测试（src/lib/auth-token.ts）
 * 用真实自动化测试取证：
 * 1. 令牌为 5 段标准 JWE（AES-256-GCM），Base64 解码后完全不包含明文用户名或角色；
 * 2. 合法 JWE 能正确解密并返回带 jti 的管理员载荷；
 * 3. 篡改密文或 GCM 认证标签任意 1 个字符立即拒绝；
 * 4. 修改 ADMIN_PASSWORD 后，此前签发的所有旧令牌毫秒级作废；
 * 5. 伪造旧版 HS256 明文 JWS 令牌（算法降级攻击）立即拒绝。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { SignJWT } from 'jose';
import { signAdminToken, verifyAdminToken } from '@/lib/auth-token';

const ORIGINAL_PASS = process.env.ADMIN_PASSWORD;
const ORIGINAL_SECRET = process.env.JWT_SECRET;

afterEach(() => {
  if (ORIGINAL_PASS === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = ORIGINAL_PASS;
  if (ORIGINAL_SECRET === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = ORIGINAL_SECRET;
});

describe('JWE (AES-256-GCM) 深度加密与严格鉴权验证', () => {
  it('1. 签发的令牌应当是 5 段 JWE 密文，且 Base64 解码不泄露任何明文载荷', async () => {
    process.env.JWT_SECRET = 'test-super-strong-jwt-secret-key-at-least-32-bytes';
    const token = await signAdminToken('admin');
    const parts = token.split('.');

    // 证据 A：5 段式 Compact JWE（header..iv.ciphertext.tag）
    expect(parts).toHaveLength(5);

    // 证据 B：Header 明确声明 dir + A256GCM
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    expect(header.alg).toBe('dir');
    expect(header.enc).toBe('A256GCM');

    // 证据 C：密文与原始令牌中均不包含任何明文 "admin" 或 "pwdSig"
    const decodedCipher = Buffer.from(parts[3], 'base64url').toString('utf8');
    expect(token).not.toContain('admin');
    expect(decodedCipher).not.toContain('admin');
    expect(decodedCipher).not.toContain('pwdSig');
  });

  it('2. 合法 JWE 应当正确解密并返回包含 RBAC 角色、tokenVersion 与 jti 的身份载荷', async () => {
    process.env.JWT_SECRET = 'test-super-strong-jwt-secret-key-at-least-32-bytes';
    const editorToken = await signAdminToken({
      userId: 2,
      username: 'editor',
      role: 'EDITOR',
      tokenVersion: 3,
    });
    const payload = await verifyAdminToken(editorToken);

    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe(2);
    expect(payload?.username).toBe('editor');
    expect(payload?.role).toBe('EDITOR');
    expect(payload?.tokenVersion).toBe(3);
    expect(payload?.jti).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('3. 篡改密文或 GCM 认证标签任意 1 个字节应当立即验签失败', async () => {
    process.env.JWT_SECRET = 'test-super-strong-jwt-secret-key-at-least-32-bytes';
    const token = await signAdminToken('admin');
    const parts = token.split('.');

    // 篡改密文（第 4 段）第 1 个字符
    const badChar = parts[3][0] === 'A' ? 'B' : 'A';
    const tamperedCipher = [parts[0], parts[1], parts[2], badChar + parts[3].slice(1), parts[4]].join('.');
    expect(await verifyAdminToken(tamperedCipher)).toBeNull();

    // 篡改 GCM Tag（第 5 段）第 1 个字符
    const badTagChar = parts[4][0] === 'A' ? 'B' : 'A';
    const tamperedTag = [parts[0], parts[1], parts[2], parts[3], badTagChar + parts[4].slice(1)].join('.');
    expect(await verifyAdminToken(tamperedTag)).toBeNull();
  });

  it('4. 修改 ADMIN_PASSWORD 后，之前签发的旧令牌应当立即全部作废', async () => {
    process.env.JWT_SECRET = 'test-super-strong-jwt-secret-key-at-least-32-bytes';
    process.env.ADMIN_PASSWORD = 'OldPassword#2025';
    const oldToken = await signAdminToken('admin');

    // 改密前有效
    expect(await verifyAdminToken(oldToken)).not.toBeNull();

    // 管理员在 Vercel 修改了密码
    process.env.ADMIN_PASSWORD = 'NewStrongPassword#2026';

    // 旧令牌立刻失效
    expect(await verifyAdminToken(oldToken)).toBeNull();
  });

  it('5. 应当拒绝旧版 HS256 明文 JWS 令牌（防御算法降级攻击）', async () => {
    const secret = 'test-super-strong-jwt-secret-key-at-least-32-bytes';
    process.env.JWT_SECRET = secret;

    const forgedJws = await new SignJWT({ username: 'admin', role: 'admin' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuer('juxinhuarui-auth')
      .setAudience('juxinhuarui-admin')
      .setExpirationTime('12h')
      .sign(new TextEncoder().encode(secret));

    expect(forgedJws.split('.')).toHaveLength(3);
    expect(await verifyAdminToken(forgedJws)).toBeNull();
  });
});
