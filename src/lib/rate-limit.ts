/**
 * 轻量级内存滑动窗口限流器
 * 用于保护公开留资接口（/api/leads）与登录接口，防止恶意脚本高频刷单。
 * 单机部署可直接使用；如未来多节点集群部署，可无缝替换为 Redis 实现。
 */

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitRecord>();
const MAX_STORE_ENTRIES = 2000;

/** 清理已过期的限流记录，防止长期运行遭受随机 IP 扫描导致内存增长 */
function cleanupExpired(now: number) {
  for (const [k, record] of store.entries()) {
    if (now > record.resetAt) {
      store.delete(k);
    }
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * 检查指定 key（通常为客户端 IP + 路由名）是否超过限流阈值
 * @param key 唯一标识
 * @param maxRequests 时间窗口内允许的最大请求次数
 * @param windowMs 时间窗口长度（毫秒）
 */
export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  if (store.size > MAX_STORE_ENTRIES) {
    cleanupExpired(now);
  }
  const existing = store.get(key);

  if (!existing || now > existing.resetAt) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    resetAt: existing.resetAt,
  };
}

/** 仅用于测试环境重置限流记录 */
export function resetRateLimitStore() {
  store.clear();
}
