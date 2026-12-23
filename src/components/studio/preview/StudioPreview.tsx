'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import { PieceHost } from '@/collections/_contract/PieceHost';
import { getCollection, isCollectionSlug } from '@/collections/_contract/registry';
import type { EventData, PieceId } from '@/collections/_contract/schema';
import type {
  BrandingContext,
  GuestContext,
  PieceLinks,
  RsvpAnswer,
  RsvpContext,
} from '@/collections/_contract/types';
import type { Locale } from '@/i18n/locales';
import { localMediaKeys, parseDraft, withResolvedMedia } from '@/lib/studio/draft';
import {
  isPreviewPiece,
  isPreviewStateMessage,
  pieceFromHash,
  pieceHash,
  PREVIEW_COLLECTION_PARAM,
  type PreviewEventMessage,
} from '@/lib/studio/preview-channel';
import { reuse } from '@/lib/studio/reuse';
import { readShareHash } from '@/lib/studio/share';
import {
  loadMediaUrl,
  mediaUrlVersion,
  peekMediaUrl,
  readCurrentDraft,
  readUiState,
  subscribeMediaUrls,
} from '@/lib/studio/storage';
import type { PreviewPiece, PreviewState, StudioDraft } from '@/lib/studio/types';

export interface StudioPreviewProps {
  /** Los pocos textos de la plataforma que la pieza necesita, por idioma. */
  texts: Record<Locale, { branding: BrandingContext; guestFallback: string }>;
}

interface Shown {
  draft: StudioDraft;
  preview: PreviewState;
}

function tell(message: PreviewEventMessage): void {
  if (window.parent !== window) window.parent.postMessage(message, window.location.origin);
}

/** `true` si el Estudio va a abrir un borrador compartido: el guardado no es el que toca. */
function parentHasSharedDraft(): boolean {
  try {
    return window.parent !== window && readShareHash(window.parent.location.hash) !== null;
  } catch {
    return false;
  }
}

/**
 * Lo que se pinta antes de que llegue el primer mensaje del Estudio: el
 * borrador guardado en este navegador. Así la vista previa no espera a nadie.
 */
function readInitial(): Shown | null {
  const draft = readCurrentDraft();
  if (!draft || parentHasSharedDraft()) return null;
  const wanted = new URLSearchParams(window.location.search).get(PREVIEW_COLLECTION_PARAM);
  // Si el Estudio va a cambiar de colección, mejor esperar su mensaje que parpadear.
  if (wanted && isCollectionSlug(wanted) && wanted !== draft.collection) return null;
  const ui = readUiState();
  return {
    draft,
    preview: {
      piece: ui.piece ?? 'invitation',
      device: ui.device ?? 'mobile',
      locale: ui.locale ?? draft.data.primaryLocale,
      replay: 0,
    },
  };
}

/** Datos con los medios locales (`idb:`) convertidos en direcciones `blob:`. */
function useResolvedMedia(data: EventData): EventData {
  const version = useSyncExternalStore(subscribeMediaUrls, mediaUrlVersion, () => 0);
  useEffect(() => {
    for (const key of localMediaKeys(data)) void loadMediaUrl(key);
  }, [data]);
  // `version` cambia cuando una dirección queda lista.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => withResolvedMedia(data, peekMediaUrl), [data, version]);
}

export default function StudioPreview({ texts }: StudioPreviewProps) {
  const [shown, setShown] = useState<Shown | null>(readInitial);

  useEffect(() => {
    const onMessage = (event: MessageEvent<unknown>) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (!isPreviewStateMessage(event.data)) return;
      const parsed = parseDraft(event.data.draft);
      const { piece, device, locale, replay } = event.data.preview;
      if (!parsed.ok || !isPreviewPiece(piece)) return;
      const incoming: Shown = {
        draft: parsed.draft,
        preview: {
          piece,
          device: device === 'desktop' ? 'desktop' : 'mobile',
          locale: parsed.draft.data.locales.includes(locale)
            ? locale
            : parsed.draft.data.primaryLocale,
          replay: typeof replay === 'number' ? replay : 0,
        },
      };
      // Lo que no cambió conserva su identidad: la pieza no rehace nada de más.
      setShown((current) => reuse(current, incoming));
    };
    window.addEventListener('message', onMessage);
    tell({ type: 'studio:ready' });
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Los enlaces entre piezas son fragmentos (`#pieza-site`): cambian la pieza sin salir.
  useEffect(() => {
    const onHash = () => {
      const piece = pieceFromHash(window.location.hash);
      if (!piece) return;
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setShown((current) => current && { ...current, preview: { ...current.preview, piece } });
      tell({ type: 'studio:piece', piece });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const onLocaleChange = useCallback((locale: Locale) => {
    setShown((current) => current && { ...current, preview: { ...current.preview, locale } });
    tell({ type: 'studio:locale', locale });
  }, []);

  if (!shown) return null;
  return <PreviewPiece shown={shown} texts={texts} onLocaleChange={onLocaleChange} />;
}

function PreviewPiece({
  shown,
  texts,
  onLocaleChange,
}: {
  shown: Shown;
  texts: StudioPreviewProps['texts'];
  onLocaleChange: (locale: Locale) => void;
}) {
  const { draft, preview } = shown;
  const { manifest } = getCollection(draft.collection);
  const data = useResolvedMedia(draft.data);

  const has = (piece: PreviewPiece) => manifest.pieces.includes(piece as PieceId);
  const piece: PieceId = has(preview.piece) ? preview.piece : (manifest.pieces[0] ?? 'invitation');
  const locale = data.locales.includes(preview.locale) ? preview.locale : data.primaryLocale;
  const mountKey = `${draft.collection}:${piece}:${preview.replay}`;

  // Cada vez que la pieza se monta de nuevo empieza desde arriba.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [mountKey]);

  const links = useMemo<PieceLinks>(
    () => ({
      invitation: manifest.pieces.includes('invitation') ? pieceHash('invitation') : undefined,
      site: manifest.pieces.includes('site') ? pieceHash('site') : undefined,
      album: manifest.pieces.includes('album') ? pieceHash('album') : undefined,
    }),
    [manifest],
  );

  const guestName = draft.guest.name.trim() || texts[locale].guestFallback;
  const guest = useMemo<GuestContext | undefined>(
    () => (piece === 'invitation' ? { name: guestName, passes: draft.guest.passes } : undefined),
    [piece, guestName, draft.guest.passes],
  );

  return (
    <Mounted
      key={mountKey}
      render={(rsvp) => (
        <PieceHost
          collection={draft.collection}
          piece={piece}
          data={data}
          locale={locale}
          onLocaleChange={onLocaleChange}
          mode="preview"
          guest={guest}
          rsvp={piece === 'invitation' && data.rsvp.enabled ? rsvp : undefined}
          links={links}
          branding={piece === 'invitation' ? texts[locale].branding : undefined}
          motionLevels={manifest.motionLevels}
          // El Estudio muestra el nivel elegido aunque este equipo sea modesto.
          forceLevel={data.appearance.motion}
        />
      )}
    />
  );
}

/**
 * Guarda lo que vive mientras la pieza está montada: la confirmación de prueba.
 * No se envía a ningún lado y se olvida al volver a montar la pieza.
 */
function Mounted({ render }: { render: (rsvp: RsvpContext) => React.ReactNode }) {
  const [answer, setAnswer] = useState<RsvpAnswer | undefined>(undefined);
  const rsvp = useMemo<RsvpContext>(
    () => ({
      answer,
      submit: async (next) => {
        // Pausa breve para que se vea el estado "enviando", como en un envío real.
        await new Promise((resolve) => window.setTimeout(resolve, 600));
        setAnswer(next);
        return { ok: true };
      },
    }),
    [answer],
  );
  return render(rsvp);
}
