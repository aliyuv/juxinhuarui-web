/**
 * 客户留资业务逻辑层（Service）
 * 协调参数校验、数据库落库与 Webhook 实时通知，供 API Route 调用并支持独立单元测试。
 */
import { createLeadSchema } from '@/lib/validators';
import { leadRepository } from '@/repositories/lead.repository';
import { notifyLeadViaWebhook } from '@/services/webhook.service';

export const leadService = {
  /** 提交新线索：校验 -> 落库 -> 触发异步通知 */
  async submitLead(rawInput: unknown) {
    const parsed = createLeadSchema.safeParse(rawInput);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || '表单参数格式有误';
      return { ok: false as const, status: 400, error: firstError };
    }

    const lead = await leadRepository.create(parsed.data);

    // 异步发送 Webhook 通知，不阻塞前端接口响应速度
    void notifyLeadViaWebhook(lead);

    return { ok: true as const, status: 201, data: lead };
  },

  /** 获取留资列表（后台管理使用） */
  async listLeads(filter?: { type?: string; status?: string }) {
    return leadRepository.findMany(filter);
  },

  /** 更新跟进状态与销售内部备注 */
  async updateLead(
    id: number,
    data: { status?: 'NEW' | 'CONTACTED' | 'CLOSED'; followUpNote?: string }
  ) {
    return leadRepository.updateById(id, data);
  },

  /** 更新跟进状态 */
  async updateLeadStatus(id: number, status: 'NEW' | 'CONTACTED' | 'CLOSED') {
    return leadRepository.updateStatus(id, status);
  },

  /** 删除线索 */
  async removeLead(id: number) {
    return leadRepository.deleteById(id);
  },
};
