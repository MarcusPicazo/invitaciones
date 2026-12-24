'use client';

import { usePathname as useFullPathname } from 'next/navigation';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/locales';

import { LocaleSwitcher } from './LocaleSwitcher';
import { readPill, readPillOnServer, subscribePill } from './pill-store';
import { SiteMotionToggle } from './SiteMotion';

/**
 * Píldora flotante de navegación · "un solo control que cambia de función"
 * (Ottografie, Best Navigation 2026).
 *
 * - En reposo: la marca (enlace al inicio) y el botón del menú.
 * - Abierta: enlaces, idioma e interruptor de animaciones, con entrada escalonada.
 * - Tras pasar el hero (o en páginas sin hero) suma el botón "Create yours";
 *   en una página de colección, "Personalize". Lo deciden las páginas con
 *   `PillHero` y `PillMode` (ver `PillMode.tsx`).
 * - Abajo en celular (al alcance del pulgar), arriba en escritorio.
 *
 * Teclado: el botón del menú lleva `aria-expanded`; al abrir, el foco entra al
 * primer enlace y queda atrapado entre el menú y la píldora; Escape cierra y
 * devuelve el foco al botón. Tocar fuera también cierra.
 *
 * Los textos llegan traducidos desde `SitePill` (servidor).
 */
export interface NavPillLabels {
  menu: string;
  close: string;
  mainNav: string;
  createYours: string;
  personalize: string;
  language: string;
  switchTo: Record<Locale, string>;
  animations: string;
  on: string;
  off: string;
}

export interface NavPillLink {
  href: '/colecciones' | '/precios' | '/estudio';
  label: string;
}

interface NavPillProps {
  locale: Locale;
  links: readonly NavPillLink[];
  labels: NavPillLabels;
  /** La marca: `<Wordmark />`. */
  brand: ReactNode;
}

const FOCUSABLE = 'a[href], button:not([disabled])';

export function NavPill({ locale, links, labels, brand }: NavPillProps) {
  const pill = useSyncExternalStore(subscribePill, readPill, readPillOnServer);
  const pathname = useFullPathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  // El menú se cierra solo al cambiar de página: solo vale para la ruta donde se abrió.
  const open = openAt === pathname;
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLSpanElement>(null);
  const widthRef = useRef<number | null>(null);

  const action = pill.action ?? (pill.heroVisible ? null : { mode: 'create' as const });
  const actionLabel =
    action?.label ?? (action?.mode === 'personalize' ? labels.personalize : labels.createYours);

  const close = (returnFocus: boolean) => {
    setOpenAt(null);
    if (returnFocus) buttonRef.current?.focus();
  };

  // Al abrir, el foco entra al menú; tocar fuera lo cierra.
  useEffect(() => {
    if (!open) return;
    const root = rootRef.current;
    root?.querySelector<HTMLElement>(`#${CSS.escape(menuId)} a[href]`)?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (root && !root.contains(event.target as Node)) setOpenAt(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, menuId]);

  // La píldora cambia de ancho al sumar o quitar su botón: el fondo lo acompaña
  // con una transformación (FLIP), sin animar el ancho.
  useLayoutEffect(() => {
    const bar = barRef.current;
    const back = backRef.current;
    if (!bar || !back) return;
    const width = bar.offsetWidth;
    const previous = widthRef.current;
    widthRef.current = width;
    if (previous === null || previous === width || width === 0) return;
    if (rootRef.current?.closest('[data-level="minimo"]')) return;
    back.animate([{ transform: `scaleX(${previous / width})` }, { transform: 'none' }], {
      duration: 450,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    });
  }, [actionLabel, action?.mode]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const items = Array.from(rootRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    const first = items[0];
    const last = items.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      ref={rootRef}
      className="st-pill"
      data-open={open ? '' : undefined}
      data-mode={action?.mode ?? 'brand'}
      onKeyDown={onKeyDown}
    >
      {open ? (
        <div id={menuId} className="st-pill__menu">
          <nav aria-label={labels.mainNav}>
            <ul className="st-pill__links">
              {links.map((link, index) => (
                <li key={link.href} style={{ '--i': index } as React.CSSProperties}>
                  <Link href={link.href} className="st-pill__link">
                    <span className="voz-mono text-oro" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="st-pill__tools" style={{ '--i': links.length } as React.CSSProperties}>
            <LocaleSwitcher
              current={locale}
              label={labels.language}
              switchLabels={labels.switchTo}
            />
            <SiteMotionToggle label={labels.animations} on={labels.on} off={labels.off} />
          </div>
        </div>
      ) : null}

      <div ref={barRef} className="st-pill__bar">
        <span ref={backRef} className="st-pill__back" aria-hidden="true" />
        {/* Su nombre accesible es el de la marca (texto del Wordmark). */}
        <Link href="/" className="st-pill__brand">
          {brand}
        </Link>
        {action ? (
          <Link
            key={action.mode}
            href={action.href ?? '/estudio'}
            className="st-pill__action"
            data-pill-action={action.mode}
          >
            {actionLabel}
          </Link>
        ) : null}
        <button
          ref={buttonRef}
          type="button"
          className="st-pill__toggle"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? labels.close : labels.menu}
          onClick={() => setOpenAt(open ? null : pathname)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path className="st-pill__line st-pill__line--a" d="M5 9h14" />
            <path className="st-pill__line st-pill__line--b" d="M5 15h14" />
          </svg>
        </button>
      </div>
    </div>
  );
}
