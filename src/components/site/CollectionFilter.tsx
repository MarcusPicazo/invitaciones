'use client';

import { useState, type ReactNode } from 'react';

export interface FilterOption {
  id: string;
  label: string;
}

interface CollectionFilterProps {
  /** Texto accesible del grupo de filtros. */
  label: string;
  allLabel: string;
  emptyLabel: string;
  options: FilterOption[];
  /** Tarjetas ya pintadas en el servidor, con los tipos de evento de cada una. */
  cards: { slug: string; types: string[]; card: ReactNode }[];
}

/** Filtro del catálogo por tipo de evento. Las tarjetas llegan ya pintadas. */
export function CollectionFilter({
  label,
  allLabel,
  emptyLabel,
  options,
  cards,
}: CollectionFilterProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const visible = cards.filter((item) => selected === null || item.types.includes(selected));

  const chip = (id: string | null, text: string) => {
    const active = selected === id;
    return (
      <button
        key={id ?? 'all'}
        type="button"
        aria-pressed={active}
        onClick={() => setSelected(id)}
        className={`label-caps min-h-11 cursor-pointer rounded-full border px-5 transition-colors ${
          active
            ? 'border-paper bg-paper text-ink'
            : 'border-line text-paper hover:border-gold hover:text-gold-2'
        }`}
      >
        {text}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-10">
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {chip(null, allLabel)}
        {options.map((option) => chip(option.id, option.label))}
      </div>

      {visible.length > 0 ? (
        <ul
          className={`grid gap-6 md:grid-cols-2 ${
            // Con pocas colecciones, dos columnas anchas se ven mejor que tres con un hueco.
            cards.length > 2 ? 'xl:grid-cols-3' : ''
          }`}
        >
          {visible.map((item) => (
            <li key={item.slug}>{item.card}</li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">{emptyLabel}</p>
      )}
      <p className="sr-only" role="status">
        {visible.length}
      </p>
    </div>
  );
}
