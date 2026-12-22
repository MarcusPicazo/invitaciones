'use client';

import { useId, useState } from 'react';

export interface PiecePreviewItem {
  id: string;
  /** Nombre de la pieza: "Invitación". */
  label: string;
  /** Dirección de la demo a pantalla completa. */
  src: string;
  /** Título accesible del marco. */
  frameTitle: string;
}

interface PiecePreviewProps {
  items: PiecePreviewItem[];
  /** Texto accesible del grupo de pestañas. */
  tabsLabel: string;
  openLabel: string;
}

/**
 * Demo en vivo dentro de un marco de teléfono.
 *
 * Muestra la pieza real (la misma página de `/demo/...`) en un `iframe`: así la
 * pieza cree que está a pantalla completa y se mueve igual que en un celular.
 * Solo se carga una pieza a la vez.
 */
export function PiecePreview({ items, tabsLabel, openLabel }: PiecePreviewProps) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const baseId = useId();
  const active = items.find((item) => item.id === activeId) ?? items[0];
  if (!active) return null;

  return (
    <div className="flex flex-col items-center gap-6">
      {items.length > 1 ? (
        <div
          role="tablist"
          aria-label={tabsLabel}
          className="border-line flex rounded-full border p-1"
        >
          {items.map((item) => {
            const selected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`${baseId}-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                onClick={() => setActiveId(item.id)}
                className={`label-caps min-h-11 cursor-pointer rounded-full px-5 transition-colors ${
                  selected ? 'bg-paper text-ink' : 'text-paper hover:text-gold-2'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={items.length > 1 ? `${baseId}-tab-${active.id}` : undefined}
        className="border-line bg-ink-2 w-full max-w-[390px] overflow-hidden rounded-[2.75rem] border-[10px] shadow-2xl"
      >
        <iframe
          key={active.id}
          src={active.src}
          title={active.frameTitle}
          loading="lazy"
          className="block aspect-[9/19] w-full border-0"
        />
      </div>

      <a
        href={active.src}
        target="_blank"
        rel="noopener"
        className="label-caps border-line text-paper hover:border-gold hover:text-gold-2 inline-flex min-h-11 items-center rounded-full border px-6 transition-colors"
      >
        {openLabel}
      </a>
    </div>
  );
}
