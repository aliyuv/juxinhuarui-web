/**
 * 客户留资与加盟线索数据访问层（Repository）
 */
import { prisma } from '@/lib/prisma';
import type { CreateLeadInput } from '@/lib/validators';

export const leadRepository = {
  /** 写入一条新的客户留资线索 */
  create(data: CreateLeadInput) {
    return prisma.lead.create({
      data: {
        type: data.type,
        name: data.name,
        phone: data.phone,
        company: data.company || null,
        province: data.province || null,
        city: data.city || null,
        district: data.district || null,
        productInterest: data.productInterest || null,
        message: data.message || null,
      },
    });
  },

  /** 查询留资列表（后台按最新提交倒序展示） */
  findMany(filter?: { type?: string; status?: string }) {
    return prisma.lead.findMany({
      where: {
        ...(filter?.type && filter.type !== 'ALL' ? { type: filter.type } : {}),
        ...(filter?.status && filter.status !== 'ALL' ? { status: filter.status } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  /** 更新留资跟进状态或内部备注 */
  updateById(id: number, data: { status?: 'NEW' | 'CONTACTED' | 'CLOSED'; followUpNote?: string }) {
    return prisma.lead.update({
      where: { id },
      data,
    });
  },

  /** 兼容旧方法 */
  updateStatus(id: number, status: 'NEW' | 'CONTACTED' | 'CLOSED') {
    return prisma.lead.update({
      where: { id },
      data: { status },
    });
  },

  /** 删除留资记录 */
  deleteById(id: number) {
    return prisma.lead.delete({ where: { id } });
  },
};
