'use client';

import Image from 'next/image';
import { useState } from 'react';

import { PhoneFrame } from './PhoneFrame';

export interface PiecePreviewItem {
  id: string;
  /** Nombre de la pieza: "Invitación". */
  label: string;
  /** Dirección de la demo a pantalla completa. */
  src: string;
  /** Título accesible del marco. */
  frameTitle: string;
  /** Miniatura que se muestra antes de abrir la demo. */
  poster?: { src: string; width: number; height: number; blurDataURL?: string; alt: string };
}

/** La misma colección contada como otro tipo de evento (XV años, Sweet 16…). */
export interface PiecePreviewVariant {
  id: string;
  /** Nombre del tipo de evento: "Sweet 16". */
  label: string;
  items: PiecePreviewItem[];
}

interface PiecePreviewProps {
  items: PiecePreviewItem[];
  /**
   * Versiones por tipo de evento, con la principal primero. Con una sola (o sin
   * ninguna) no se muestra el selector y se usan `items`.
   */
  variants?: PiecePreviewVariant[];
  /** Texto accesible del grupo de botones que elige el tipo de evento. */
  variantsLabel?: string;
  /** Texto accesible del grupo de botones que elige la pieza. */
  tabsLabel: string;
  playLabel: string;
  openLabel: string;
}

/**
 * Demo en vivo dentro de un marco de teléfono.
 *
 * Muestra la pieza real (la misma página de `/demo/...`) en un `iframe`: así la
 * pieza cree que está a pantalla completa y se mueve igual que en un celular.
 * La demo se carga hasta que la persona la pide: antes solo se ve la miniatura,
 * para no gastar datos ni frenar la página. Elegir otro tipo de evento ya es
 * pedirla: esa versión no tiene miniatura y se abre de una vez.
 */
export function PiecePreview({
  items: defaultItems,
  variants,
  variantsLabel,
  tabsLabel,
  playLabel,
  openLabel,
}: PiecePreviewProps) {
  const hasVariants = variants !== undefined && variants.length > 1;
  const [variantId, setVariantId] = useState(variants?.[0]?.id);
  const variant = hasVariants
    ? (variants.find((candidate) => candidate.id === variantId) ?? variants[0])
    : undefined;
  const items = variant?.items ?? defaultItems;

  const [activeId, setActiveId] = useState(items[0]?.id);
  const [opened, setOpened] = useState<readonly string[]>([]);
  const active = items.find((item) => item.id === activeId) ?? items[0];
  if (!active) return null;
  const openKey = `${variant?.id ?? ''}:${active.id}`;
  const isOpen = opened.includes(openKey) || !active.poster;

  return (
    <div className="flex flex-col items-center gap-6">
      {hasVariants ? (
        <div
          role="group"
          aria-label={variantsLabel}
          className="border-line flex rounded-full border p-1"
        >
          {variants.map((candidate) => {
            const selected = candidate.id === variant?.id;
            return (
              <button
                key={candidate.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setVariantId(candidate.id)}
                className={`label-caps min-h-11 cursor-pointer rounded-full px-5 transition-colors ${
                  selected ? 'bg-gold text-ink' : 'text-paper hover:text-gold-2'
                }`}
              >
                {candidate.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {items.length > 1 ? (
        <div
          role="group"
          aria-label={tabsLabel}
          className="border-line flex rounded-full border p-1"
        >
          {items.map((item) => {
            const selected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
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

      <div className="w-full max-w-[360px]">
        <PhoneFrame>
          {isOpen ? (
            <iframe
              key={openKey}
              src={active.src}
              title={active.frameTitle}
              className="absolute inset-0 size-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setOpened((current) => [...current, openKey])}
              className="group absolute inset-0 size-full cursor-pointer"
            >
              {active.poster ? (
                <Image
                  src={active.poster.src}
                  width={active.poster.width}
                  height={active.poster.height}
                  alt={active.poster.alt}
                  sizes="360px"
                  placeholder={active.poster.blurDataURL ? 'blur' : 'empty'}
                  blurDataURL={active.poster.blurDataURL}
                  className="absolute inset-0 size-full object-cover object-top"
                />
              ) : null}
              <span className="absolute inset-0 bg-black/35 transition-colors group-hover:bg-black/20" />
              <span className="bg-paper text-ink label-caps absolute bottom-8 left-1/2 inline-flex min-h-12 -translate-x-1/2 items-center gap-3 rounded-full px-6 whitespace-nowrap shadow-xl transition-transform group-hover:scale-105">
                <svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true">
                  <path d="M0 0v14l12-7z" fill="currentColor" />
                </svg>
                {playLabel}
              </span>
            </button>
          )}
        </PhoneFrame>
      </div>

      <a
        href={active.src}
        target="_blank"
        rel="noopener"
        className="label-caps text-muted hover:text-gold-2 inline-flex min-h-11 items-center underline underline-offset-4 transition-colors"
      >
        {openLabel}
      </a>
    </div>
  );
}
