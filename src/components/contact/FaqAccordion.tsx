'use client';

/**
 * 常见问题手风琴交互组件（FaqAccordion）
 */
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/services/setting.service';

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {faqs.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={item.q}
            className="overflow-hidden rounded-xl border border-brand-ink/10 bg-white shadow-sm"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-brand-ink hover:bg-brand-paper/60 transition-colors"
            >
              <span className="text-sm sm:text-base">{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-brand-red transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-brand-ink/10 px-5 py-4 text-sm leading-relaxed text-brand-muted bg-brand-paper/40">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
