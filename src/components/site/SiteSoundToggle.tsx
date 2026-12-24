'use client';

import { playSiteCue, setSiteSound, useSiteSound } from './site-sound';

/**
 * Interruptor visible del sonido del sitio (cierre). Siempre opt-in: apagado
 * hasta que el visitante lo enciende aquí o en la obertura. Mismo aspecto que
 * el interruptor de animaciones (`mk-toggle`).
 */
export function SiteSoundToggle({ label, on, off }: { label: string; on: string; off: string }) {
  const enabled = useSiteSound();
  return (
    <button
      type="button"
      className="mk-toggle"
      aria-pressed={enabled}
      data-sound-toggle=""
      onClick={() => {
        setSiteSound(!enabled);
        if (!enabled) playSiteCue('tap');
      }}
    >
      <span className="mk-toggle__label">{label}</span>
      <span className="mk-toggle__state" aria-hidden="true">
        {enabled ? on : off}
      </span>
      <span className="mk-sr">{enabled ? on : off}</span>
    </button>
  );
}
