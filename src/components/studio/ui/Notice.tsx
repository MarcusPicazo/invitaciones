import type { ReactNode } from 'react';

import { cx } from './styles';

type NoticeTone = 'info' | 'success' | 'warning' | 'error';

const TONES: Record<NoticeTone, string> = {
  info: 'border-line bg-ink-2 text-paper-2',
  success: 'border-[#9bd6a8]/40 bg-[#9bd6a8]/10 text-[#cdebd3]',
  warning: 'border-gold/50 bg-gold/10 text-gold-2',
  error: 'border-[#ff9d8a]/50 bg-[#ff9d8a]/10 text-[#ffcabf]',
};

interface NoticeProps {
  tone?: NoticeTone;
  title?: ReactNode;
  children?: ReactNode;
  /** `true` para que un lector de pantalla lo anuncie al aparecer. */
  live?: boolean;
  testId?: string;
  className?: string;
}

/** Aviso corto dentro del panel: una explicación, una advertencia o un error. */
export function Notice({
  tone = 'info',
  title,
  children,
  live = false,
  testId,
  className,
}: NoticeProps) {
  return (
    <div
      role={live ? (tone === 'error' ? 'alert' : 'status') : undefined}
      data-testid={testId}
      className={cx(
        'flex flex-col gap-1 rounded-2xl border px-4 py-3 text-sm leading-snug',
        TONES[tone],
        className,
      )}
    >
      {title ? <p className="text-paper font-medium">{title}</p> : null}
      {children}
    </div>
  );
}
