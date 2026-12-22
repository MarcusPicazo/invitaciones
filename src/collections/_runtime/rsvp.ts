'use client';

import { useCallback, useState } from 'react';

import type { GuestContext, RsvpAnswer, RsvpContext } from '../_contract/types';

export type RsvpStatus = 'idle' | 'sending' | 'done' | 'error';

export interface RsvpForm {
  /** `null` mientras el invitado no elige sí o no. */
  attending: boolean | null;
  passes: number;
  diet: string;
  message: string;
  status: RsvpStatus;
  /** Respuesta guardada (la previa o la recién enviada). */
  saved: RsvpAnswer | undefined;
  maxPasses: number;
  /** `true` si se puede enviar: ya eligió y no se está enviando. */
  canSubmit: boolean;
  /** `true` si la fecha límite ya pasó. */
  closed: boolean;
  setAttending: (value: boolean) => void;
  setPasses: (value: number) => void;
  setDiet: (value: string) => void;
  setMessage: (value: string) => void;
  submit: () => Promise<void>;
  /** Vuelve al formulario para cambiar una respuesta ya enviada. */
  edit: () => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Estado del formulario de confirmación, igual para todas las colecciones.
 * La colección decide cómo se ve; esta función decide cómo se comporta.
 * Funciona sin animaciones y sin GSAP.
 */
export function useRsvpForm(
  guest: GuestContext | undefined,
  rsvp: RsvpContext | undefined,
): RsvpForm {
  const maxPasses = Math.max(1, guest?.passes ?? 1);
  const previous = rsvp?.answer;

  const [attending, setAttendingState] = useState<boolean | null>(previous?.attending ?? null);
  const [passes, setPassesState] = useState(
    clamp(previous?.attending ? previous.passes : maxPasses, 1, maxPasses),
  );
  const [diet, setDiet] = useState(previous?.diet ?? '');
  const [message, setMessage] = useState(previous?.message ?? '');
  const [status, setStatus] = useState<RsvpStatus>(previous ? 'done' : 'idle');
  const [saved, setSaved] = useState<RsvpAnswer | undefined>(previous);

  // La respuesta guardada puede llegar después del primer pintado (en la demo
  // vive en el navegador). Si el invitado aún no tocó nada, se adopta.
  const [seenPrevious, setSeenPrevious] = useState(previous);
  if (previous !== seenPrevious) {
    setSeenPrevious(previous);
    if (previous && status === 'idle' && attending === null) {
      setAttendingState(previous.attending);
      setPassesState(clamp(previous.attending ? previous.passes : maxPasses, 1, maxPasses));
      setDiet(previous.diet ?? '');
      setMessage(previous.message ?? '');
      setSaved(previous);
      setStatus('done');
    }
  }

  const closed = Boolean(rsvp?.closed);
  const canSubmit = attending !== null && status !== 'sending' && !closed && Boolean(rsvp);

  const setAttending = useCallback((value: boolean) => {
    setAttendingState(value);
    setStatus((current) => (current === 'error' ? 'idle' : current));
  }, []);

  const setPasses = useCallback(
    (value: number) => setPassesState(clamp(Math.round(value), 1, maxPasses)),
    [maxPasses],
  );

  const submit = useCallback(async () => {
    if (!rsvp || attending === null || closed) return;
    const answer: RsvpAnswer = {
      attending,
      passes: attending ? passes : 0,
      diet: attending && diet.trim() ? diet.trim().slice(0, 200) : undefined,
      message: message.trim() ? message.trim().slice(0, 500) : undefined,
    };
    setStatus('sending');
    try {
      const result = await rsvp.submit(answer);
      if (result.ok) {
        setSaved(answer);
        setStatus('done');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }, [attending, closed, diet, message, passes, rsvp]);

  const edit = useCallback(() => setStatus('idle'), []);

  return {
    attending,
    passes,
    diet,
    message,
    status,
    saved,
    maxPasses,
    canSubmit,
    closed,
    setAttending,
    setPasses,
    setDiet,
    setMessage,
    submit,
    edit,
  };
}
