'use client';

/**
 * 全局顶部导航栏（Navbar）
 * 严格体现业务权重：B2B 供应链源头工厂（供应链产品、工厂实力）置于最前，
 * 旗下自营品牌（俏八妹）与招商加盟作为次一级核心导航。
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import type { ContactSettings } from '@/services/setting.service';
import { InquiryModal } from '@/components/shared/InquiryModal';

const NAV_ITEMS = [
  { href: '/', label: '首页' },
  { href: '/products', label: '供应链产品' },
  { href: '/#factory', label: '源头工厂与OEM' },
  { href: '/brand', label: '自营品牌·俏八妹' },
  { href: '/franchise', label: '招商加盟' },
  { href: '/news', label: '新闻动态' },
  { href: '/contact', label: '联系我们' },
];

export function Navbar({ contact }: { contact: ContactSettings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // 管理后台页面不显示前台导航栏
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-ink/95 backdrop-blur-md text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* 品牌 Logo（深底使用反白版聚鑫华睿 Logo） */}
          <Link href="/" className="flex items-center gap-3 group" aria-label="聚鑫华睿首页">
            <img
              src="/images/brand/logo-light.png"
              alt="四川聚鑫华睿食品有限公司 Logo"
              className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>

          {/* 桌面端主导航 */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="主导航">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : !item.href.includes('#') && pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-sm font-medium tracking-wide transition-colors ${
                    isActive ? 'text-brand-gold' : 'text-white/85 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-brand-red rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 右侧主 CTA（突出 B2B 供应链试样/贴牌） */}
          <div className="hidden lg:flex items-center gap-4">
            <a
              href={`tel:${contact.phoneRaw}`}
              className="flex items-center gap-1.5 text-xs text-brand-gold hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{contact.phone}</span>
            </a>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-sm bg-brand-red px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-brand-redDark"
            >
              免费申请试样
            </button>
          </div>

          {/* 移动端菜单按钮 */}
          <button
            type="button"
            className="lg:hidden rounded p-2 text-white/90 hover:bg-white/10"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? '关闭导航菜单' : '打开导航菜单'}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* 移动端展开抽屉 */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-brand-ink px-4 pb-6 pt-3">
            <nav className="flex flex-col gap-3" aria-label="移动端导航">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded px-3 py-2 text-sm text-white/90 hover:bg-white/10"
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setModalOpen(true);
                }}
                className="mt-2 w-full rounded bg-brand-red py-2.5 text-sm font-medium text-white"
              >
                免费申请试样 / OEM定制
              </button>
            </nav>
          </div>
        )}
      </header>

      <InquiryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultType="OEM_SAMPLE"
        title="B2B 供应链试样 / OEM贴牌咨询"
      />
    </>
  );
}
