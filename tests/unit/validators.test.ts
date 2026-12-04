/**
 * 单元测试：Zod 参数校验模块（src/lib/validators.ts）
 * 验证手机号正则、留资类型枚举、产品 slug 命名规范等边界条件。
 */
import { describe, expect, it } from 'vitest';
import { createLeadSchema, productSchema } from '@/lib/validators';

describe('createLeadSchema 参数校验', () => {
  it('应当通过合法的 B2B 试样留资数据', () => {
    const res = createLeadSchema.safeParse({
      type: 'OEM_SAMPLE',
      name: '王经理',
      phone: '13800138000',
      company: '成都某某连锁火锅',
      productInterest: '大师2号底料',
      message: '希望寄样测试牛油味型',
    });
    expect(res.success).toBe(true);
  });

  it('应当拒绝格式错误的手机号', () => {
    const res = createLeadSchema.safeParse({
      type: 'FRANCHISE',
      name: '李老板',
      phone: '12345',
    });
    expect(res.success).toBe(false);
  });

  it('应当拒绝非法咨询类型', () => {
    const res = createLeadSchema.safeParse({
      type: 'UNKNOWN_TYPE',
      name: '测试用户',
      phone: '13912345678',
    });
    expect(res.success).toBe(false);
  });
});

describe('productSchema 产品参数校验', () => {
  it('应当拒绝包含中文或空格的 slug', () => {
    const res = productSchema.safeParse({
      slug: '非法 slug',
      name: '测试底料',
      category: '牛油底料',
      subtitle: '核心卖点',
      description: '详细介绍超过五个字符',
      specs: '500g/袋',
      moq: '免费寄样',
      flavorProfile: '麻辣鲜香',
      imageUrl: '/images/products/master-2-base.jpg',
    });
    expect(res.success).toBe(false);
  });
});
