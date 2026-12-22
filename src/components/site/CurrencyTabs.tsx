'use client';

import { useId, useState, type ReactNode } from 'react';

interface CurrencyTabsProps {
  /** Texto accesible del grupo. */
  label: string;
  /** Una opción por moneda, con su contenido ya pintado en el servidor. */
  options: { id: string; label: string; content: ReactNode }[];
  defaultId: string;
}

/** Cambia la moneda de la página de precios. Los precios llegan ya pintados. */
export function CurrencyTabs({ label, options, defaultId }: CurrencyTabsProps) {
  const [activeId, setActiveId] = useState(defaultId);
  const baseId = useId();
  const active = options.find((option) => option.id === activeId) ?? options[0];
  if (!active) return null;

  return (
    <div className="flex flex-col gap-8">
      <div
        role="tablist"
        aria-label={label}
        className="border-line flex self-start rounded-full border p-1"
      >
        {options.map((option) => {
          const selected = option.id === active.id;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              id={`${baseId}-${option.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              onClick={() => setActiveId(option.id)}
              className={`label-caps min-h-11 cursor-pointer rounded-full px-5 transition-colors ${
                selected ? 'bg-paper text-ink' : 'text-paper hover:text-gold-2'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-${active.id}`}>
        {active.content}
      </div>
    </div>
  );
}
