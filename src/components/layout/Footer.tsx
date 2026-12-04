'use client';

/**
 * 全局底部页脚（Footer）
 * 展示企业简介、快捷导航、总部联系方式、双抖音官方二维码（俏八妹 & 创始人军哥）及管理后台入口。
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '@/data/site-config';

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-brand-ink text-white/80 border-t border-brand-gold/20">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* 左侧：品牌简介 */}
          <div className="lg:col-span-4 space-y-5">
            <img
              src="/images/brand/logo-light.png"
              alt="聚鑫华睿"
              className="h-10 w-auto object-contain"
            />
            <p className="text-sm leading-relaxed text-white/70">
              {COMPANY_INFO.subSlogan}
            </p>
            <p className="text-xs text-brand-gold/90">
              旗下自主品牌：{COMPANY_INFO.subBrands.join(' · ')}
            </p>
          </div>

          {/* 中间：导航与联系 */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wider mb-4">核心板块</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/products" className="hover:text-brand-gold transition-colors">
                    B2B 供应链产品
                  </Link>
                </li>
                <li>
                  <Link href="/#factory" className="hover:text-brand-gold transition-colors">
                    OEM / ODM 贴牌定制
                  </Link>
                </li>
                <li>
                  <Link href="/brand" className="hover:text-brand-gold transition-colors">
                    俏八妹第三代地摊火锅
                  </Link>
                </li>
                <li>
                  <Link href="/franchise" className="hover:text-brand-gold transition-colors">
                    招商加盟合作
                  </Link>
                </li>
                <li>
                  <Link href="/news" className="hover:text-brand-gold transition-colors">
                    新闻与行业洞察
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white tracking-wider mb-4">联系总部</h3>
              <ul className="space-y-3 text-xs leading-relaxed">
                <li className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-brand-red shrink-0 mt-0.5" />
                  <div>
                    <div className="text-white font-medium">{COMPANY_INFO.phone}</div>
                    <div className="text-white/60">手机：{COMPANY_INFO.mobile}</div>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <Mail className="h-4 w-4 text-brand-red shrink-0 mt-0.5" />
                  <span>{COMPANY_INFO.email}</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-brand-red shrink-0 mt-0.5" />
                  <span>{COMPANY_INFO.address}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* 右侧：双官方二维码 */}
          <div className="lg:col-span-4 flex flex-wrap gap-6 lg:justify-end">
            <div className="text-center">
              <div className="rounded-lg bg-white p-2 inline-block">
                <img
                  src="/images/qr/qiaobamei-douyin.png"
                  alt="扫一扫了解俏八妹"
                  className="h-24 w-24 object-contain"
                />
              </div>
              <p className="mt-2 text-xs text-white/75">扫一扫 · 了解俏八妹</p>
            </div>
            <div className="text-center">
              <div className="rounded-lg bg-white p-2 inline-block">
                <img
                  src="/images/qr/founder-junge.png"
                  alt="扫一扫了解创始人军哥"
                  className="h-24 w-24 object-contain"
                />
              </div>
              <p className="mt-2 text-xs text-white/75">扫一扫 · 了解创始人军哥</p>
            </div>
          </div>
        </div>

        {/* 底部版权栏 */}
        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>版权所有 © {new Date().getFullYear()} {COMPANY_INFO.name} · 保留所有权利</p>
          <div className="flex items-center gap-4">
            <span>{COMPANY_INFO.website}</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 hover:text-brand-gold transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>管理后台</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
