/**
 * Clases compartidas de los controles del Estudio. Todo control mide al menos
 * 44 px de alto y muestra el foco (el contorno dorado viene de `site.css`).
 */

export const controlClass =
  'border-line bg-ink-2 text-paper placeholder:text-muted hover:border-paper/40 w-full min-h-11 rounded-xl border px-3.5 py-2.5 text-base leading-snug transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-[#ff9d8a]';

export const labelClass = 'text-paper-2 text-sm font-medium';
export const hintClass = 'text-muted text-sm leading-snug';
export const errorClass = 'text-sm leading-snug text-[#ffb4a6]';

const BUTTON_BASE =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45';

export const buttonVariants = {
  primary: `${BUTTON_BASE} bg-gold text-ink hover:bg-gold-2`,
  secondary: `${BUTTON_BASE} border border-line text-paper hover:border-gold hover:text-gold-2`,
  ghost: `${BUTTON_BASE} text-paper-2 hover:bg-paper/10 hover:text-paper`,
  danger: `${BUTTON_BASE} border border-[#ff9d8a]/50 text-[#ffb4a6] hover:border-[#ff9d8a] hover:bg-[#ff9d8a]/10`,
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

/** Une clases, saltándose las vacías. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
