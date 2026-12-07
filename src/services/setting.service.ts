/**
 * 站点动态配置服务层（Service）
 * 从数据库读取联系方式、首页指标、FAQ、口碑、招牌锅底与展示图片；
 * 若某项尚未在后台自定义，则安全回退到 site-config.ts 的初始默认值，保证零报错且零业务死数据。
 */
import { z } from 'zod';
import {
  COMPANY_INFO,
  CORE_METRICS,
  FAQ_LIST,
  SIGNATURE_POTS,
  TESTIMONIALS,
} from '@/data/site-config';
import { settingRepository } from '@/repositories/setting.repository';

export interface ContactSettings {
  phone: string;
  phoneRaw: string;
  mobile: string;
  email: string;
  address: string;
  qiaobameiQr: string;
  founderQr: string;
  partnersWallImage: string;
  stabilityImage: string;
}

export interface MetricItem {
  value: string;
  label: string;
  desc: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface TestimonialItem {
  role: string;
  name: string;
  title: string;
  quote: string;
}

export interface PotItem {
  name: string;
  tag: string;
  image: string;
}

/** 企微与 Webhook 通知配置（仅后台管理员可读写，不通过公开接口暴露） */
export interface NotificationSettings {
  webhookUrl: string;
  wecomBotId: string;
  wecomBotSecret: string;
  wecomTargetId: string;
}

export interface SiteSettingsData {
  contact: ContactSettings;
  metrics: MetricItem[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  signaturePots: PotItem[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  contact: {
    phone: COMPANY_INFO.phone,
    phoneRaw: COMPANY_INFO.phoneRaw,
    mobile: COMPANY_INFO.mobile,
    email: COMPANY_INFO.email,
    address: COMPANY_INFO.address,
    qiaobameiQr: '/images/qr/qiaobamei-douyin.png',
    founderQr: '/images/qr/founder-junge.png',
    partnersWallImage: '/images/banners/partners-wall.webp',
    stabilityImage: '/images/banners/four-stability-systems.webp',
  },
  metrics: CORE_METRICS.map((m) => ({ ...m })),
  faqs: FAQ_LIST.map((f) => ({ ...f })),
  testimonials: TESTIMONIALS.map((t) => ({ ...t })),
  signaturePots: SIGNATURE_POTS.map((p) => ({ ...p })),
};

const settingsPatchSchema = z.object({
  contact: z
    .object({
      phone: z.string().trim().min(1),
      phoneRaw: z.string().trim().min(1),
      mobile: z.string().trim().min(1),
      email: z.string().trim().min(1),
      address: z.string().trim().min(1),
      qiaobameiQr: z.string().trim().min(1),
      founderQr: z.string().trim().min(1),
      partnersWallImage: z.string().trim().min(1),
      stabilityImage: z.string().trim().min(1),
    })
    .optional(),
  metrics: z
    .array(
      z.object({
        value: z.string().trim().min(1),
        label: z.string().trim().min(1),
        desc: z.string().trim().min(1),
      })
    )
    .optional(),
  faqs: z
    .array(
      z.object({
        q: z.string().trim().min(1),
        a: z.string().trim().min(1),
      })
    )
    .optional(),
  testimonials: z
    .array(
      z.object({
        role: z.string().trim().min(1),
        name: z.string().trim().min(1),
        title: z.string().trim().min(1),
        quote: z.string().trim().min(1),
      })
    )
    .optional(),
  signaturePots: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        tag: z.string().trim().min(1),
        image: z.string().trim().min(1),
      })
    )
    .optional(),
});

const notificationSchema = z.object({
  webhookUrl: z.string().trim().max(500).default(''),
  wecomBotId: z.string().trim().max(120).default(''),
  wecomBotSecret: z.string().trim().max(200).default(''),
  wecomTargetId: z.string().trim().max(300).default(''),
});

function safeParseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const settingService = {
  /** 获取完整站点动态配置 */
  async getSiteSettings(): Promise<SiteSettingsData> {
    try {
      const rows = await settingRepository.findAll();
      const map = new Map(rows.map((r) => [r.key, r.value]));
      return {
        contact: {
          ...DEFAULT_SITE_SETTINGS.contact,
          ...safeParseJson<Partial<ContactSettings>>(map.get('contact'), {}),
        },
        metrics: safeParseJson<MetricItem[]>(map.get('metrics'), DEFAULT_SITE_SETTINGS.metrics),
        faqs: safeParseJson<FaqItem[]>(map.get('faqs'), DEFAULT_SITE_SETTINGS.faqs),
        testimonials: safeParseJson<TestimonialItem[]>(
          map.get('testimonials'),
          DEFAULT_SITE_SETTINGS.testimonials
        ),
        signaturePots: safeParseJson<PotItem[]>(
          map.get('signaturePots'),
          DEFAULT_SITE_SETTINGS.signaturePots
        ),
      };
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  },

  /** 保存后台修改的站点配置 */
  async saveSiteSettings(rawInput: unknown) {
    const parsed = settingsPatchSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '站点配置参数格式有误',
      };
    }

    const entries = Object.entries(parsed.data).filter(([, v]) => v !== undefined);
    for (const [key, val] of entries) {
      await settingRepository.upsert(key, JSON.stringify(val));
    }

    const updated = await this.getSiteSettings();
    return { ok: true as const, status: 200, data: updated };
  },

  /** 读取通知配置（优先使用后台保存在数据库中的配置，未填时回退 .env） */
  async getNotificationSettings(): Promise<NotificationSettings> {
    const envDefaults: NotificationSettings = {
      webhookUrl: process.env.WEBHOOK_URL?.trim() || '',
      wecomBotId: process.env.WECOM_BOT_ID?.trim() || '',
      wecomBotSecret: process.env.WECOM_BOT_SECRET?.trim() || '',
      wecomTargetId: process.env.WECOM_TARGET_ID?.trim() || '',
    };

    try {
      const rows = await settingRepository.findAll();
      const raw = rows.find((r) => r.key === 'notifications')?.value;
      if (!raw) return envDefaults;
      const saved = safeParseJson<Partial<NotificationSettings>>(raw, {});
      return {
        webhookUrl: saved.webhookUrl ?? envDefaults.webhookUrl,
        wecomBotId: saved.wecomBotId ?? envDefaults.wecomBotId,
        wecomBotSecret: saved.wecomBotSecret ?? envDefaults.wecomBotSecret,
        wecomTargetId: saved.wecomTargetId ?? envDefaults.wecomTargetId,
      };
    } catch {
      return envDefaults;
    }
  },

  /** 保存后台提交的通知配置 */
  async saveNotificationSettings(rawInput: unknown) {
    const parsed = notificationSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        status: 400,
        error: parsed.error.issues[0]?.message || '通知配置格式有误',
      };
    }
    await settingRepository.upsert('notifications', JSON.stringify(parsed.data));
    return { ok: true as const, status: 200, data: parsed.data };
  },
};
