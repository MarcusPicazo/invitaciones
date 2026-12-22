import type { ReactNode } from 'react';

interface SectionHeadingProps {
  kicker: string;
  /** Título, normalmente con una parte en cursiva. */
  title: ReactNode;
  lede?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}

/** Encabezado de sección de la plataforma: etiqueta, título grande y bajada. */
export function SectionHeading({
  kicker,
  title,
  lede,
  as: Tag = 'h2',
  className = '',
}: SectionHeadingProps) {
  return (
    <header className={`flex max-w-3xl flex-col gap-5 ${className}`}>
      <p className="label-caps text-gold">{kicker}</p>
      <Tag
        className={`font-display leading-[0.95] tracking-[-0.03em] text-balance ${
          Tag === 'h1' ? 'text-[clamp(2.6rem,8vw,5.5rem)]' : 'text-[clamp(2.1rem,5.5vw,4rem)]'
        }`}
      >
        {title}
      </Tag>
      {lede ? <p className="text-paper-2 text-lg leading-snug">{lede}</p> : null}
    </header>
  );
}

/** Para `t.rich`: pinta `<em>` en cursiva dorada. */
export const richEm = {
  em: (chunks: ReactNode) => <em className="text-gold-2 italic">{chunks}</em>,
};

const BUTTON_BASE =
  'label-caps inline-flex min-h-12 items-center justify-center rounded-full px-7 transition-colors';

/** Clases de los botones de la plataforma. */
export const buttonClass = {
  primary: `${BUTTON_BASE} bg-gold text-ink hover:bg-gold-2`,
  secondary: `${BUTTON_BASE} border border-line text-paper hover:border-gold hover:text-gold-2`,
};
