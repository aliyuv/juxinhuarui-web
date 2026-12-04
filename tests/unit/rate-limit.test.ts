/**
 * 单元测试：滑动窗口限流器（src/lib/rate-limit.ts）
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, resetRateLimitStore } from '@/lib/rate-limit';

describe('checkRateLimit 滑动窗口限流', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it('在阈值内应当允许请求，超出阈值后应当拦截', () => {
    const key = 'leads:127.0.0.1';
    expect(checkRateLimit(key, 3, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 10_000).allowed).toBe(true);

    const blocked = checkRateLimit(key, 3, 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
