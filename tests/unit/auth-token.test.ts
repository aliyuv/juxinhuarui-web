/**
 * 单元测试：管理员 JWT 鉴权模块（src/lib/auth-token.ts）
 */
import { describe, expect, it } from 'vitest';
import { signAdminToken, verifyAdminToken } from '@/lib/auth-token';

describe('JWT 签发与校验', () => {
  it('签发的合法 Token 应当能正确解析管理员身份', async () => {
    const token = await signAdminToken('admin');
    const payload = await verifyAdminToken(token);
    expect(payload).toEqual({ username: 'admin', role: 'admin' });
  });

  it('篡改后的无效 Token 应当返回 null', async () => {
    const payload = await verifyAdminToken('invalid.jwt.token');
    expect(payload).toBeNull();
  });
});
