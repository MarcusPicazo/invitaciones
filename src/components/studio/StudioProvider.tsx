'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { mediaLostOnSwitch } from '@/collections/_contract/appearance';
import { sampleFor } from '@/collections/_contract/demo';
import {
  collectionSlugs,
  getCollection,
  type CollectionSlug,
} from '@/collections/_contract/registry';
import {
  eventDataSchema,
  parseEventData,
  type EventType,
  type MediaItem,
} from '@/collections/_contract/schema';
import {
  MEDIA_LIMITS,
  validateMediaFile,
} from '@/collections/_runtime/motion-kit/mediaFrame.logic';
import type { Locale } from '@/i18n/locales';
import {
  checklist as buildChecklist,
  contentChanged,
  createDraft,
  isLocalMedia,
  keepLocalMedia,
  localMediaKey,
  localMediaKeys,
  localMediaSrc,
  newDraftId,
  parseDraftJson,
  pickSampleGuest,
  portableDraft,
  serializeDraft,
  switchCollection,
  type DraftSeed,
} from '@/lib/studio/draft';
import {
  AUDIO_MAX_BYTES,
  fileKind,
  IMAGE_MAX_BYTES,
  isAudioType,
  probeImage,
  probeVideo,
} from '@/lib/studio/media-probe';
import {
  decodeDraft,
  encodeDraft,
  encodeDraftSync,
  readShareHash,
  shareHash,
} from '@/lib/studio/share';
import {
  createDraftSaver,
  deleteMedia,
  loadMediaUrl,
  mediaUrlVersion,
  peekMediaUrl,
  pruneMedia,
  putMedia,
  readCurrentDraft,
  readDraft,
  readPreviousId,
  readUiState,
  removeDraft,
  subscribeMediaUrls,
  writePreviousId,
  writeUiState,
  type DraftSaver,
} from '@/lib/studio/storage';
import type {
  DraftGuest,
  ImportResult,
  MediaResult,
  PreviewState,
  SaveState,
  StudioApi,
  StudioDraft,
  StudioStep,
} from '@/lib/studio/types';

/**
 * Estado del Estudio: el borrador, el paso abierto y lo que muestra la vista
 * previa. Todo vive en el navegador.
 *
 * El primer render es idéntico al del servidor: `ready` es `false` y el
 * borrador es el de los datos de ejemplo que manda la página. Después se lee el
 * borrador guardado (o el que trae un enlace de vista previa) y `ready` pasa a
 * `true`. Hasta entonces nada se guarda ni se puede cambiar.
 */

const StudioContext = createContext<StudioApi | null>(null);

/** Aviso de que el borrador abierto reemplazó a otro (importado o compartido). */
export interface StudioShellApi {
  /** Por qué hay un borrador anterior guardado; `null` si no lo hay. */
  replaced: 'imported' | 'shared' | null;
  /** Vuelve al borrador que estaba abierto antes. */
  restorePrevious: () => void;
  dismissReplaced: () => void;
}

const StudioShellContext = createContext<StudioShellApi | null>(null);

/** Estado y acciones del Estudio. Solo dentro de `StudioProvider`. */
export function useStudio(): StudioApi {
  const api = useContext(StudioContext);
  if (!api) throw new Error('useStudio() se usa dentro de <StudioProvider>');
  return api;
}

/** Cosas del armazón que no forman parte del contrato de los pasos. */
export function useStudioShell(): StudioShellApi {
  const api = useContext(StudioShellContext);
  if (!api) throw new Error('useStudioShell() se usa dentro de <StudioProvider>');
  return api;
}

interface StudioProviderProps {
  uiLocale: Locale;
  /** Colección que pide la dirección. `null` en `/estudio` (sin colección). */
  routeCollection: CollectionSlug | null;
  /** Datos de ejemplo de la colección inicial, ya validados en el servidor. */
  sample: DraftSeed;
  /** Paso que se abre si esta pestaña no recuerda otro. */
  initialStep: StudioStep;
  /** Dirección del Estudio en este idioma, sin colección: `/en/studio`. */
  basePath: string;
  children: ReactNode;
}

const now = () => new Date();

/** Datos de ejemplo de una colección, listos para un borrador. */
async function loadSeed(slug: CollectionSlug, type?: EventType): Promise<DraftSeed> {
  const { manifest, loadSample } = getCollection(slug);
  const wanted = type && manifest.eventTypes.includes(type) ? type : undefined;
  const sample = sampleFor(await loadSample(), wanted);
  const data = parseEventData(sample.data);
  return { collection: slug, data, guest: pickSampleGuest(sample.guests, data.primaryLocale) };
}

const clampGuest = (guest: DraftGuest): DraftGuest => ({
  name: guest.name.slice(0, 120),
  passes: Math.min(20, Math.max(1, Math.round(Number.isFinite(guest.passes) ? guest.passes : 1))),
});

export function StudioProvider({
  uiLocale,
  routeCollection,
  sample,
  initialStep,
  basePath,
  children,
}: StudioProviderProps) {
  const [draft, setDraft] = useState<StudioDraft>(() => createDraft(sample));
  const draftRef = useRef(draft);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  const [step, setStep] = useState<StudioStep>(initialStep);
  const [preview, setPreviewState] = useState<PreviewState>({
    piece: 'invitation',
    device: 'mobile',
    locale: sample.data.locales.includes(uiLocale) ? uiLocale : sample.data.primaryLocale,
    replay: 0,
  });
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [replaced, setReplaced] = useState<StudioShellApi['replaced']>(null);

  // Datos de ejemplo ya cargados, por colección: cambiar de colección es instantáneo.
  const seeds = useRef(new Map<CollectionSlug, DraftSeed>([[sample.collection, sample]]));
  const saver = useRef<DraftSaver | null>(null);

  // Se vuelve a pintar cuando una dirección `blob:` nueva queda lista.
  const urlVersion = useSyncExternalStore(subscribeMediaUrls, mediaUrlVersion, () => 0);

  const syncUrl = useCallback(
    (collection: CollectionSlug) => {
      const path = `${basePath}/${collection}`;
      if (window.location.pathname !== path || window.location.hash) {
        window.history.replaceState(window.history.state, '', path + window.location.search);
      }
    },
    [basePath],
  );

  /** Único punto por el que cambia el borrador: lo pinta, lo guarda y limpia archivos sueltos. */
  const commit = useCallback((next: StudioDraft) => {
    const before = draftRef.current;
    draftRef.current = next;
    setDraft(next);
    saver.current?.schedule(next);
    if (before.id === next.id) {
      const kept = new Set(localMediaKeys(next.data));
      for (const key of localMediaKeys(before.data)) {
        if (!kept.has(key)) void deleteMedia(key);
      }
    }
  }, []);

  // ── Arranque: borrador guardado o enlace de vista previa ─────────────────
  useEffect(() => {
    let alive = true;
    // Un solo guardador para toda la vida del Estudio, aunque React desconecte
    // y vuelva a conectar los efectos (pasa al desarrollar y si algo se suspende
    // más arriba). Por lo mismo, el borrador se lee del navegador una sola vez.
    saver.current ??= createDraftSaver({ onState: setSaveState });
    const instance = saver.current;

    const boot = async () => {
      if (readyRef.current) return;

      const stored = readCurrentDraft();
      const shared = readShareHash(window.location.hash);
      const decoded = shared ? await decodeDraft(shared) : null;
      if (!alive) return;

      const ui = readUiState();
      let next: StudioDraft;
      let nextStep: StudioStep = routeCollection ? (ui.step ?? initialStep) : initialStep;
      let fromLink = false;

      if (decoded?.ok && decoded.draft.id !== stored?.id) {
        // Un borrador compartido: se abre sin tocar el que ya estaba guardado.
        next = decoded.draft;
        fromLink = true;
      } else if (!stored) {
        next = createDraft(sample, { id: newDraftId(), now: now() });
      } else if (routeCollection && stored.collection !== routeCollection && !decoded?.ok) {
        const manifest = getCollection(routeCollection).manifest;
        if (mediaLostOnSwitch(manifest, stored.data.appearance).length === 0) {
          next = switchCollection(stored, manifest, { sample, now: now() }).draft;
        } else {
          // Cambiar se llevaría fotos: mejor que lo decida en el paso "Colección".
          next = stored;
          nextStep = 'collection';
        }
      } else {
        next = stored;
      }

      draftRef.current = next;
      readyRef.current = true;
      setDraft(next);
      setStep(nextStep);
      setPreviewState((current) => ({
        ...current,
        piece: ui.piece ?? current.piece,
        device: ui.device ?? current.device,
        locale:
          ui.locale && next.data.locales.includes(ui.locale)
            ? ui.locale
            : next.data.locales.includes(uiLocale)
              ? uiLocale
              : next.data.primaryLocale,
      }));
      if (fromLink) {
        if (stored) {
          writePreviousId(stored.id);
          setReplaced('shared');
        }
      } else if (readPreviousId() && readPreviousId() !== next.id) {
        setReplaced('imported');
      }
      setReady(true);
      syncUrl(next.collection);
      if (next !== stored) instance.schedule(next);
      else setSaveState('saved');
      void pruneMedia();
    };
    void boot();

    const flush = () => instance.flush();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      alive = false;
      instance.flush();
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // Solo al montar: la página no cambia estas propiedades sin volver a montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Los datos de ejemplo de las demás colecciones se cargan en un rato libre.
  useEffect(() => {
    if (!ready) return;
    const load = () => {
      for (const slug of collectionSlugs) {
        if (seeds.current.has(slug)) continue;
        void loadSeed(slug)
          .then((seed) => seeds.current.set(slug, seed))
          .catch(() => {});
      }
    };
    const idle = window.requestIdleCallback?.(load, { timeout: 2000 });
    const timer = idle === undefined ? window.setTimeout(load, 600) : undefined;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [ready]);

  // Paso y vista previa se recuerdan en esta pestaña (y los lee la vista previa al cargar).
  useEffect(() => {
    if (!ready) return;
    writeUiState({
      step,
      piece: preview.piece,
      device: preview.device,
      locale: preview.locale,
    });
  }, [ready, step, preview.piece, preview.device, preview.locale]);

  // ── Datos ────────────────────────────────────────────────────────────────
  const update = useCallback<StudioApi['update']>(
    (recipe) => {
      if (!readyRef.current) return false;
      const current = draftRef.current;
      const next = recipe(current.data);
      if (next === current.data) return true;
      if (!eventDataSchema.safeParse(next).success) return false;
      commit({
        ...current,
        data: next,
        updatedAt: now().toISOString(),
        fromSample: Boolean(current.fromSample) && !contentChanged(current.data, next),
      });
      return true;
    },
    [commit],
  );

  const setAppearance = useCallback<StudioApi['setAppearance']>(
    (patch) => update((data) => ({ ...data, appearance: { ...data.appearance, ...patch } })),
    [update],
  );

  const setCollection = useCallback<StudioApi['setCollection']>(
    (slug) => {
      const current = draftRef.current;
      if (!readyRef.current || slug === current.collection) return [];
      const manifest = getCollection(slug).manifest;
      const seed = seeds.current.get(slug);
      const { draft: next, lostMedia } = switchCollection(current, manifest, {
        sample: seed,
        now: now(),
      });
      commit(next);
      syncUrl(slug);

      if (current.fromSample && !seed) {
        // Los datos de ejemplo de la colección nueva aún no llegan: se ponen al llegar,
        // si el anfitrión no escribió nada mientras tanto.
        void loadSeed(slug)
          .then((loaded) => {
            seeds.current.set(slug, loaded);
            const latest = draftRef.current;
            if (latest.id !== next.id || latest.collection !== slug || !latest.fromSample) return;
            commit({
              ...latest,
              guest: loaded.guest,
              data: { ...loaded.data, appearance: latest.data.appearance },
              updatedAt: now().toISOString(),
            });
          })
          .catch(() => {});
      }
      return lostMedia;
    },
    [commit, syncUrl],
  );

  const setGuest = useCallback<StudioApi['setGuest']>(
    (patch) => {
      if (!readyRef.current) return;
      const current = draftRef.current;
      commit({
        ...current,
        guest: clampGuest({ ...current.guest, ...patch }),
        updatedAt: now().toISOString(),
      });
    },
    [commit],
  );

  const fillWithSample = useCallback<StudioApi['fillWithSample']>(async () => {
    if (!readyRef.current) return;
    const { collection, data } = draftRef.current;
    const seed = await loadSeed(collection, data.type).catch(() => null);
    const current = draftRef.current;
    if (!seed || current.collection !== collection) return;
    // Se cambia el contenido; la apariencia que ya eligió (y sus fotos) se queda.
    commit({
      ...current,
      guest: seed.guest,
      fromSample: true,
      updatedAt: now().toISOString(),
      data: {
        ...seed.data,
        appearance: {
          ...current.data.appearance,
          media: { ...seed.data.appearance.media, ...current.data.appearance.media },
        },
      },
    });
  }, [commit]);

  const reset = useCallback<StudioApi['reset']>(async () => {
    if (!readyRef.current) return;
    const { collection } = draftRef.current;
    const seed = await loadSeed(collection).catch(() => null);
    const current = draftRef.current;
    if (!seed || current.collection !== collection) return;
    commit(createDraft(seed, { id: current.id, now: now() }));
    setPreviewState((state) => ({ ...state, replay: state.replay + 1 }));
  }, [commit]);

  // ── Vista previa ─────────────────────────────────────────────────────────
  const setPreview = useCallback<StudioApi['setPreview']>((patch) => {
    setPreviewState((current) => ({ ...current, ...patch, replay: current.replay }));
  }, []);

  const replayIntro = useCallback(() => {
    setPreviewState((current) => ({ ...current, replay: current.replay + 1 }));
  }, []);

  // ── Medios ───────────────────────────────────────────────────────────────
  const addMedia = useCallback(
    async (slotId: string, file: File): Promise<MediaResult> => {
      const fail = (error: Extract<MediaResult, { ok: false }>['error']): MediaResult => ({
        ok: false,
        error,
      });
      if (!readyRef.current) return fail('storage');
      const { collection } = draftRef.current;
      const slot = getCollection(collection).manifest.mediaSlots.find(
        (candidate) => candidate.id === slotId,
      );
      if (!slot || slot.kind === 'none') return fail('unsupported-format');
      if (!(file.size > 0)) return fail('empty');

      const kind = fileKind(file);
      const accepted =
        slot.kind === 'image|video' ? kind === 'image' || kind === 'video' : slot.kind === kind;
      if (!kind || !accepted) return fail('unsupported-format');

      const max = slot.max ?? 1;
      const filled = draftRef.current.data.appearance.media[slotId]?.length ?? 0;
      // Un espacio de un solo archivo se reemplaza; uno de varios, lleno, no admite más.
      if (max > 1 && filled >= max) return fail('slot-full');

      let item: MediaItem;
      const stored: string[] = [];
      try {
        if (kind === 'audio') {
          if (!isAudioType(file.type)) return fail('unsupported-format');
          if (file.size > AUDIO_MAX_BYTES) return fail('too-large');
          stored.push(await putMedia(file));
          item = { kind: 'audio', src: localMediaSrc(stored[0] ?? '') };
        } else if (kind === 'video') {
          const info = await probeVideo(file);
          const check = validateMediaFile({
            kind: 'video',
            sizeBytes: file.size,
            durationSeconds: info.durationSeconds,
            mimeType: file.type,
          });
          if (!check.ok) return fail(check.errors[0] ?? 'unsupported-format');
          const limit = slot.maxVideoSeconds ?? MEDIA_LIMITS.videoSeconds;
          if ((info.durationSeconds ?? 0) > limit + 0.05) return fail('too-long');
          // Sin póster un video no se muestra: mejor decirlo que guardarlo a medias.
          if (!info.poster) return fail('unsupported-format');
          stored.push(await putMedia(file), await putMedia(info.poster));
          item = {
            kind: 'video',
            src: localMediaSrc(stored[0] ?? ''),
            poster: localMediaSrc(stored[1] ?? ''),
            width: info.width,
            height: info.height,
          };
        } else {
          const check = validateMediaFile({
            kind: 'image',
            sizeBytes: file.size,
            mimeType: file.type,
          });
          if (!check.ok) return fail(check.errors[0] ?? 'unsupported-format');
          if (file.size > IMAGE_MAX_BYTES) return fail('too-large');
          const info = await probeImage(file);
          if (!info) return fail('unsupported-format');
          stored.push(await putMedia(file));
          item = {
            kind: 'image',
            src: localMediaSrc(stored[0] ?? ''),
            width: info.width,
            height: info.height,
          };
        }
      } catch {
        await Promise.all(stored.map((key) => deleteMedia(key)));
        return fail('storage');
      }

      // Mientras se leía el archivo pudo cambiar la colección o llenarse el espacio.
      const latest = draftRef.current;
      const current = latest.data.appearance.media[slotId] ?? [];
      const saved =
        latest.collection === collection &&
        (max === 1 || current.length < max) &&
        update((data) => ({
          ...data,
          appearance: {
            ...data.appearance,
            media: {
              ...data.appearance.media,
              [slotId]: max === 1 ? [item] : [...(data.appearance.media[slotId] ?? []), item],
            },
          },
        }));
      if (!saved) {
        await Promise.all(stored.map((key) => deleteMedia(key)));
        return fail(latest.collection === collection ? 'slot-full' : 'storage');
      }
      // Deja lista la dirección `blob:` para que la vista previa no espere.
      stored.forEach((key) => void loadMediaUrl(key));
      return { ok: true, item };
    },
    [update],
  );

  const removeMedia = useCallback(
    async (slotId: string, index: number): Promise<void> => {
      update((data) => {
        const items = data.appearance.media[slotId];
        if (!items || index < 0 || index >= items.length) return data;
        const media = { ...data.appearance.media };
        const rest = items.filter((_, at) => at !== index);
        if (rest.length > 0) media[slotId] = rest;
        else delete media[slotId];
        return { ...data, appearance: { ...data.appearance, media } };
      });
    },
    [update],
  );

  const setFocal = useCallback(
    (slotId: string, index: number, focal: { x: number; y: number }) => {
      const clamp = (value: number) =>
        Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0.5));
      update((data) => {
        const items = data.appearance.media[slotId];
        if (!items?.[index]) return data;
        return {
          ...data,
          appearance: {
            ...data.appearance,
            media: {
              ...data.appearance.media,
              [slotId]: items.map((item, at) =>
                at === index ? { ...item, focal: { x: clamp(focal.x), y: clamp(focal.y) } } : item,
              ),
            },
          },
        };
      });
    },
    [update],
  );

  const resolveMedia = useCallback(
    (src: string): string => {
      if (!isLocalMedia(src)) return src;
      const key = localMediaKey(src);
      const url = peekMediaUrl(key);
      if (!url) void loadMediaUrl(key);
      return url ?? '';
    },
    // `urlVersion` cambia cuando llega una dirección: quien use `resolve` se vuelve a pintar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [urlVersion],
  );

  const saveMusicFile = useCallback<StudioApi['saveMusicFile']>(async (file) => {
    if (!readyRef.current) return null;
    if (!isAudioType(file.type) || !(file.size > 0) || file.size > AUDIO_MAX_BYTES) return null;
    try {
      // Si al final no se usa, la limpieza del siguiente arranque lo borra.
      return localMediaSrc(await putMedia(file));
    } catch {
      return null;
    }
  }, []);

  // ── Exportar, importar y compartir ───────────────────────────────────────
  const openDraft = useCallback(
    (next: StudioDraft, reason: NonNullable<StudioShellApi['replaced']>) => {
      const current = draftRef.current;
      saver.current?.flush();
      if (current.id !== next.id) {
        writePreviousId(current.id);
        setReplaced(reason);
      }
      commit(next);
      saver.current?.flush();
      syncUrl(next.collection);
      setPreviewState((state) => ({ ...state, replay: state.replay + 1 }));
    },
    [commit, syncUrl],
  );

  const exportDraft = useCallback(() => serializeDraft(draftRef.current), []);

  const importDraft = useCallback(
    (json: string): ImportResult => {
      if (!readyRef.current) return { ok: false, error: 'invalid' };
      const parsed = parseDraftJson(json);
      if (!parsed.ok) return parsed;
      const current = draftRef.current;
      // El archivo no trae fotos. Si es este mismo borrador, conserva las que ya tiene aquí.
      const incoming = portableDraft(parsed.draft);
      const data =
        incoming.id === current.id ? keepLocalMedia(incoming.data, current.data) : incoming.data;
      openDraft({ ...incoming, data, updatedAt: now().toISOString() }, 'imported');
      return { ok: true };
    },
    [openDraft],
  );

  const shareBase = useCallback(
    () => `${window.location.origin}${basePath}/${draftRef.current.collection}`,
    [basePath],
  );
  const shareUrl = useCallback(
    () => shareBase() + shareHash(encodeDraftSync(draftRef.current)),
    [shareBase],
  );
  const createShareUrl = useCallback(
    async () => shareBase() + shareHash(await encodeDraft(draftRef.current)),
    [shareBase],
  );

  const restorePrevious = useCallback(() => {
    const id = readPreviousId();
    const previous = id ? readDraft(id) : null;
    writePreviousId(null);
    setReplaced(null);
    if (!previous) return;
    const discarded = draftRef.current.id;
    saver.current?.flush();
    if (discarded !== previous.id) removeDraft(discarded);
    commit(previous);
    saver.current?.flush();
    syncUrl(previous.collection);
    setPreviewState((state) => ({ ...state, replay: state.replay + 1 }));
  }, [commit, syncUrl]);

  const dismissReplaced = useCallback(() => {
    writePreviousId(null);
    setReplaced(null);
  }, []);

  // ── Lo que se entrega ────────────────────────────────────────────────────
  const manifest = getCollection(draft.collection).manifest;
  // Compara con la fecha de hoy: solo en el navegador, nunca al pintar en el servidor.
  const checklist = useMemo(
    () => (ready ? buildChecklist(draft, manifest, { locale: uiLocale }) : []),
    [ready, draft, manifest, uiLocale],
  );

  // La vista previa nunca apunta a una pieza o un idioma que el borrador no tiene.
  const shownPreview = useMemo<PreviewState>(() => {
    const piece = manifest.pieces.includes(preview.piece)
      ? preview.piece
      : (manifest.pieces[0] ?? 'invitation');
    const locale = draft.data.locales.includes(preview.locale)
      ? preview.locale
      : draft.data.primaryLocale;
    return piece === preview.piece && locale === preview.locale
      ? preview
      : { ...preview, piece, locale };
  }, [preview, manifest, draft.data.locales, draft.data.primaryLocale]);

  const media = useMemo<StudioApi['media']>(
    () => ({ add: addMedia, remove: removeMedia, setFocal, resolve: resolveMedia }),
    [addMedia, removeMedia, setFocal, resolveMedia],
  );

  const api = useMemo<StudioApi>(
    () => ({
      ready,
      draft,
      data: draft.data,
      manifest,
      uiLocale,
      saveState,
      step,
      setStep,
      update,
      setAppearance,
      setCollection,
      setGuest,
      fillWithSample,
      reset,
      preview: shownPreview,
      setPreview,
      replayIntro,
      media,
      saveMusicFile,
      checklist,
      exportDraft,
      importDraft,
      shareUrl,
      createShareUrl,
    }),
    [
      ready,
      draft,
      manifest,
      uiLocale,
      saveState,
      step,
      update,
      setAppearance,
      setCollection,
      setGuest,
      fillWithSample,
      reset,
      shownPreview,
      setPreview,
      replayIntro,
      media,
      saveMusicFile,
      checklist,
      exportDraft,
      importDraft,
      shareUrl,
      createShareUrl,
    ],
  );

  const shell = useMemo<StudioShellApi>(
    () => ({ replaced, restorePrevious, dismissReplaced }),
    [replaced, restorePrevious, dismissReplaced],
  );

  return (
    <StudioContext.Provider value={api}>
      <StudioShellContext.Provider value={shell}>{children}</StudioShellContext.Provider>
    </StudioContext.Provider>
  );
}
