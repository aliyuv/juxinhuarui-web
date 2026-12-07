/**
 * 单元测试：留资业务服务层（src/services/lead.service.ts）
 * 通过 Mock Repository 与 Webhook 服务，验证分层解耦设计下业务逻辑可脱离数据库独立测试。
 */
import { describe, expect, it, vi } from 'vitest';
import { leadRepository } from '@/repositories/lead.repository';
import * as webhookService from '@/services/webhook.service';
import { leadService } from '@/services/lead.service';

describe('leadService.submitLead 业务逻辑', () => {
  it('合法提交应当调用落库并异步触发 Webhook 通知', async () => {
    const fakeLead = {
      id: 99,
      type: 'OEM_SAMPLE',
      name: '陈总',
      phone: '13812345678',
      company: '川味连锁餐饮',
      province: null,
      city: null,
      district: null,
      productInterest: '大师2号底料',
      message: '需要定制牛油底料',
      followUpNote: null,
      status: 'NEW',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const createSpy = vi.spyOn(leadRepository, 'create').mockResolvedValue(fakeLead);
    const webhookSpy = vi.spyOn(webhookService, 'notifyLeadViaWebhook').mockResolvedValue(true);

    const result = await leadService.submitLead({
      type: 'OEM_SAMPLE',
      name: '陈总',
      phone: '13812345678',
      company: '川味连锁餐饮',
      productInterest: '大师2号底料',
      message: '需要定制牛油底料',
    });

    expect(result.ok).toBe(true);
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(webhookSpy).toHaveBeenCalledWith(fakeLead);

    createSpy.mockRestore();
    webhookSpy.mockRestore();
  });

  it('非法手机号应当直接返回 400 错误且不操作数据库', async () => {
    const createSpy = vi.spyOn(leadRepository, 'create');
    const result = await leadService.submitLead({
      type: 'OEM_SAMPLE',
      name: '陈总',
      phone: 'not-a-phone',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
    }
    expect(createSpy).not.toHaveBeenCalled();
    createSpy.mockRestore();
  });
});
