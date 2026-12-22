import { brand } from '@/config/brand';

/** Logotipo provisional: un diafragma de cámara y el nombre de la marca. */
export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="text-gold">
        <circle cx="12" cy="12" r="10.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      </svg>
      <span className="font-display text-2xl leading-none tracking-tight italic">{brand.name}</span>
    </span>
  );
}
