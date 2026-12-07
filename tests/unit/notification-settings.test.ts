/**
 * 单元测试：后台动态企微通知配置服务（settingService.getNotificationSettings / saveNotificationSettings）
 */
import { describe, expect, it, vi } from 'vitest';
import { settingRepository } from '@/repositories/setting.repository';
import { settingService } from '@/services/setting.service';

describe('settingService 通知配置读写', () => {
  it('后台保存的数据库配置应当优先于环境变量生效', async () => {
    const findSpy = vi.spyOn(settingRepository, 'findAll').mockResolvedValue([
      {
        key: 'notifications',
        value: JSON.stringify({
          webhookUrl: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=db-key',
          wecomBotId: 'aib-from-db',
          wecomBotSecret: 'secret-from-db',
          wecomTargetId: 'YuZhanYu',
        }),
        updatedAt: new Date(),
      },
    ]);

    const cfg = await settingService.getNotificationSettings();
    expect(cfg.webhookUrl).toBe('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=db-key');
    expect(cfg.wecomBotId).toBe('aib-from-db');
    expect(cfg.wecomTargetId).toBe('YuZhanYu');

    findSpy.mockRestore();
  });

  it('saveNotificationSettings 应当校验并持久化到 SiteSetting 表', async () => {
    const upsertSpy = vi.spyOn(settingRepository, 'upsert').mockResolvedValue({
      key: 'notifications',
      value: '{}',
      updatedAt: new Date(),
    });

    const res = await settingService.saveNotificationSettings({
      webhookUrl: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=test',
      wecomBotId: 'aib-123',
      wecomBotSecret: 'sec-456',
      wecomTargetId: 'YuZhanYu',
    });

    expect(res.ok).toBe(true);
    expect(upsertSpy).toHaveBeenCalledTimes(1);
    upsertSpy.mockRestore();
  });
});
