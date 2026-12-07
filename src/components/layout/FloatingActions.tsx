'use client';

/**
 * 右侧悬浮快捷工具栏（FloatingActions）
 * 提供全站常驻的：免费试样弹窗、一键拨打 400 热线、返回顶部。
 */
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp, FlaskConical, Phone } from 'lucide-react';
import type { ContactSettings } from '@/services/setting.service';
import { InquiryModal } from '@/components/shared/InquiryModal';

export function FloatingActions({ contact }: { contact: ContactSettings }) {
  const pathname = usePathname();
  const [modalOpen, setModalOpen] = useState(false);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-6 right-4 z-30 flex flex-col gap-2.5 sm:right-6">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="group flex items-center gap-2 rounded-full bg-brand-red px-4 py-3 text-xs font-semibold text-white shadow-elevated transition-all hover:bg-brand-redDark"
          aria-label="免费申请试样"
        >
          <FlaskConical className="h-4 w-4" />
          <span className="hidden sm:inline">申请试样</span>
        </button>

        <a
          href={`tel:${contact.phoneRaw}`}
          className="flex items-center justify-center gap-2 rounded-full bg-brand-ink px-4 py-3 text-xs font-medium text-brand-gold shadow-elevated border border-brand-gold/30 transition-all hover:bg-brand-charcoal"
          aria-label="拨打服务热线"
        >
          <Phone className="h-4 w-4" />
          <span className="hidden sm:inline">400热线</span>
        </a>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex h-10 w-10 self-end items-center justify-center rounded-full bg-white text-brand-ink shadow-card border border-brand-ink/10 hover:bg-brand-cream"
          aria-label="返回顶部"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>

      <InquiryModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
