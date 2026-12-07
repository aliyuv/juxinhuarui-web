/**
 * 根布局文件（RootLayout）
 * 统一挂载全局 SEO 元信息、顶部导航栏、底部页脚与右侧悬浮咨询栏。
 */
import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingActions } from '@/components/layout/FloatingActions';
import { COMPANY_INFO } from '@/data/site-config';
import { settingService } from '@/services/setting.service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'https://www.juxinhuarui.com'),
  title: {
    default: `${COMPANY_INFO.shortName} - 火锅底料源头定制工厂 | 俏八妹第三代地摊火锅`,
    template: `%s | ${COMPANY_INFO.shortName}`,
  },
  description:
    '四川聚鑫华睿食品有限公司专注火锅底料调味与食材标准化，提供酶解牛油/清油火锅底料研发生产、OEM/ODM贴牌代工服务；旗下拥有俏八妹第三代地摊火锅等自营品牌。',
  keywords: [
    '聚鑫华睿',
    '火锅底料源头工厂',
    '火锅底料OEM贴牌',
    '酶解牛油底料',
    '餐饮调味标准化',
    '俏八妹第三代地摊火锅',
  ],
  icons: {
    icon: '/images/brand/favicon.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await settingService.getSiteSettings();
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col bg-brand-paper text-brand-ink">
        <Navbar contact={settings.contact} />
        <main className="flex-1">{children}</main>
        <Footer contact={settings.contact} />
        <FloatingActions contact={settings.contact} />
      </body>
    </html>
  );
}
