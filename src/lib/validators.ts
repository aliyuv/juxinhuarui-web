/**
 * 统一请求参数校验模块（基于 Zod）
 * 将所有前端表单与后端 API 的数据结构校验集中在此处，前后端复用同一套规则，
 * 避免校验逻辑散落在各个接口或页面组件中。
 */
import { z } from 'zod';

/** 中国大陆手机号校验（11位，1开头，第二位3-9）或常见座机号 */
const PHONE_REGEX = /^(1[3-9]\d{9}|0\d{2,3}-?\d{7,8}|400-?\d{3}-?\d{4})$/;

/** 客户留资 / 试样申请 / 招商加盟提交参数校验 */
export const createLeadSchema = z.object({
  type: z.enum(['OEM_SAMPLE', 'FRANCHISE', 'CONTACT'], {
    errorMap: () => ({ message: '请选择有效的咨询类型' }),
  }),
  name: z
    .string()
    .trim()
    .min(1, '请输入您的姓名')
    .max(50, '姓名长度不能超过50个字符'),
  phone: z
    .string()
    .trim()
    .transform((val) => val.replace(/\s+/g, ''))
    .refine((val) => PHONE_REGEX.test(val), '请输入正确的11位手机号或座机号'),
  company: z.string().trim().max(100, '公司名称不能超过100字').optional().or(z.literal('')),
  province: z.string().trim().max(30).optional().or(z.literal('')),
  city: z.string().trim().max(30).optional().or(z.literal('')),
  district: z.string().trim().max(30).optional().or(z.literal('')),
  productInterest: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().max(1000, '需求描述请控制在1000字以内').optional().or(z.literal('')),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;

/** 后台更新留资跟进状态与内部备注校验 */
export const updateLeadSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'CLOSED']).optional(),
  followUpNote: z.string().trim().max(1000, '备注不能超过1000字').optional(),
});

/** 保留旧别名以兼容已有引用 */
export const updateLeadStatusSchema = updateLeadSchema;

/** 后台新增/编辑产品校验 */
export const productSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'URL标识至少2个字符')
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'URL标识仅支持小写字母、数字与连字符'),
  name: z.string().trim().min(2, '请输入产品名称').max(100),
  category: z.string().trim().min(2, '请选择产品分类').max(40),
  subtitle: z.string().trim().min(2, '请输入核心卖点').max(160),
  description: z.string().trim().min(5, '请输入产品详情介绍').max(2000),
  specs: z.string().trim().min(2, '请输入规格说明').max(200),
  moq: z.string().trim().min(2, '请输入起订/贴牌说明').max(200),
  flavorProfile: z.string().trim().min(2, '请输入风味标签').max(120),
  imageUrl: z.string().trim().min(1, '请提供图片路径'),
  featured: z.boolean().optional().default(false),
  sortOrder: z.number().int().optional().default(0),
});

export type ProductInput = z.infer<typeof productSchema>;

/** 后台新增新闻校验 */
export const newsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'URL标识仅支持小写字母、数字与连字符'),
  title: z.string().trim().min(3, '标题至少3个字').max(150),
  category: z.string().trim().min(2).max(40),
  summary: z.string().trim().min(5).max(300),
  content: z.string().trim().min(10, '正文至少10个字').max(10000),
  coverImage: z.string().trim().min(1).default('/images/news/news-1.webp'),
  isPublished: z.boolean().optional().default(true),
});

export type NewsInput = z.infer<typeof newsSchema>;

/** 后台新增/编辑俏八妹门店校验 */
export const storeSchema = z.object({
  name: z.string().trim().min(2, '请输入门店名称').max(80),
  city: z.string().trim().min(2, '请输入所在城市').max(60),
  address: z.string().trim().min(2, '请输入门店地址/商圈说明').max(200),
  badge: z.string().trim().min(1, '请输入门店标签').max(30),
  imageUrl: z.string().trim().min(1, '请上传或填写门店图片'),
  sortOrder: z.number().int().optional().default(0),
});

export type StoreInput = z.infer<typeof storeSchema>;

/** 后台管理员登录校验 */
export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, '请输入管理员账号'),
  password: z.string().min(1, '请输入管理员密码'),
});
