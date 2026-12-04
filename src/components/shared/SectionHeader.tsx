/**
 * 通用新中式板块标题组件（SectionHeader）
 * 统一全站各区块的视觉节奏：英文字母眉标 + 中式衬线大标题 + 祥云川红装饰线 + 辅助说明。
 */

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  theme?: 'light' | 'dark';
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'center',
  theme = 'light',
}: SectionHeaderProps) {
  const isCenter = align === 'center';
  const isDark = theme === 'dark';

  return (
    <div className={isCenter ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl text-left'}>
      <div
        className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] ${
          isDark ? 'text-brand-gold' : 'text-brand-red'
        }`}
      >
        <span className="h-px w-6 bg-current" />
        <span>{eyebrow}</span>
        {isCenter && <span className="h-px w-6 bg-current" />}
      </div>

      <h2
        className={`mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl ${
          isDark ? 'text-white' : 'text-brand-ink'
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mt-4 text-sm leading-relaxed sm:text-base ${
            isDark ? 'text-white/70' : 'text-brand-muted'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
