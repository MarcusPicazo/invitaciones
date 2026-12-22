import type { ReactNode } from 'react';

/** Marco de teléfono para mostrar una pieza o su miniatura. */
export function PhoneFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border-ink-3 bg-ink-2 relative aspect-[9/18] w-full overflow-hidden rounded-[2.6rem] border-[9px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ${className}`}
    >
      {children}
    </div>
  );
}
