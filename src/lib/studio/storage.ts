import { isLocale, type Locale } from '@/i18n/locales';

import { parseDraftJson } from './draft';
import {
  STUDIO_STEPS,
  type PreviewDevice,
  type PreviewPiece,
  type SaveState,
  type StudioDraft,
  type StudioStep,
} from './types';

/**
 * Almacenamiento del Estudio, todo en el navegador:
 *
 * - el borrador (texto JSON) en `localStorage`: `studio:draft:<id>` y
 *   `studio:current` con el id del que está abierto;
 * - fotos, videos y música (Blob) en IndexedDB: base `convite-studio`, almacén
 *   `media`, clave → Blob;
 * - qué se está viendo (paso y vista previa) en `sessionStorage`, por pestaña.
 *
 * Nada de esto lanza: en modo privado, sin cuota o sin IndexedDB el Estudio
 * sigue funcionando en memoria y avisa que no pudo guardar.
 */

export const DRAFT_KEY_PREFIX = 'studio:draft:';
export const CURRENT_KEY = 'studio:current';
export const UI_KEY = 'studio:ui';

export const draftKey = (id: string): string => `${DRAFT_KEY_PREFIX}${id}`;

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function browserStorage(kind: 'localStorage' | 'sessionStorage'): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window[kind];
  } catch {
    // Con las cookies bloqueadas, solo leer `window.localStorage` ya lanza.
    return null;
  }
}

// ── Borrador ────────────────────────────────────────────────────────────────

/** Borrador que estaba abierto en este navegador, ya validado. `null` si no hay o no sirve. */
export function readCurrentDraft(
  storage: StorageLike | null = browserStorage('localStorage'),
): StudioDraft | null {
  if (!storage) return null;
  try {
    const id = storage.getItem(CURRENT_KEY);
    if (!id) return null;
    const raw = storage.getItem(draftKey(id));
    if (!raw) return null;
    const parsed = parseDraftJson(raw);
    return parsed.ok ? parsed.draft : null;
  } catch {
    return null;
  }
}

/** Guarda el borrador y lo marca como el abierto. `false` si el navegador no dejó. */
export function writeDraft(
  draft: StudioDraft,
  storage: StorageLike | null = browserStorage('localStorage'),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(draftKey(draft.id), JSON.stringify(draft));
    storage.setItem(CURRENT_KEY, draft.id);
    return true;
  } catch {
    return false;
  }
}

export function removeDraft(
  id: string,
  storage: StorageLike | null = browserStorage('localStorage'),
): void {
  try {
    storage?.removeItem(draftKey(id));
  } catch {
    // Nada que hacer: ya no estaba o el navegador no deja tocar el almacenamiento.
  }
}

export interface DraftSaver {
  /** Programa el guardado. Varias llamadas seguidas guardan una sola vez, lo último. */
  schedule: (draft: StudioDraft) => void;
  /** Guarda ya lo que esté pendiente (al salir de la página). */
  flush: () => void;
  /** Olvida lo pendiente sin guardarlo. */
  cancel: () => void;
}

/**
 * Guardado diferido: espera `delay` ms desde el último cambio para no escribir
 * en cada tecla. `onState` avisa "guardando", "guardado" o "error".
 */
export function createDraftSaver(
  options: {
    delay?: number;
    write?: (draft: StudioDraft) => boolean;
    onState?: (state: SaveState) => void;
  } = {},
): DraftSaver {
  const { delay = 300, write = writeDraft, onState } = options;
  let pending: StudioDraft | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const flush = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    if (!pending) return;
    const draft = pending;
    pending = null;
    onState?.(write(draft) ? 'saved' : 'error');
  };

  return {
    schedule(draft) {
      pending = draft;
      onState?.('saving');
      if (timer !== undefined) clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    flush,
    cancel() {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      pending = null;
    },
  };
}

// ── Lo que se está viendo ───────────────────────────────────────────────────

/** Paso abierto y controles de la vista previa. Vale para esta pestaña. */
export interface StudioUiState {
  step?: StudioStep;
  piece?: PreviewPiece;
  device?: PreviewDevice;
  locale?: Locale;
}

const PIECES: readonly PreviewPiece[] = ['invitation', 'site', 'album'];
const DEVICES: readonly PreviewDevice[] = ['mobile', 'desktop'];

export function readUiState(
  storage: StorageLike | null = browserStorage('sessionStorage'),
): StudioUiState {
  try {
    const raw = storage?.getItem(UI_KEY);
    if (!raw) return {};
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    if (typeof value !== 'object' || value === null) return {};
    const pick = <T extends string>(candidate: unknown, allowed: readonly T[]): T | undefined =>
      allowed.find((item) => item === candidate);
    return {
      step: pick(value.step, STUDIO_STEPS),
      piece: pick(value.piece, PIECES),
      device: pick(value.device, DEVICES),
      locale: isLocale(value.locale) ? value.locale : undefined,
    };
  } catch {
    return {};
  }
}

export function writeUiState(
  state: StudioUiState,
  storage: StorageLike | null = browserStorage('sessionStorage'),
): void {
  try {
    storage?.setItem(UI_KEY, JSON.stringify(state));
  } catch {
    // Sin almacenamiento: al recargar se vuelve al primer paso, nada más.
  }
}

// ── Medios (IndexedDB) ──────────────────────────────────────────────────────

export const MEDIA_DB = 'convite-studio';
export const MEDIA_STORE = 'media';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    try {
      const request = indexedDB.open(MEDIA_DB, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(MEDIA_STORE)) {
          request.result.createObjectStore(MEDIA_STORE);
        }
      };
      request.onsuccess = () => {
        // Si otra pestaña necesita actualizar la base, esta la suelta.
        request.result.onversionchange = () => {
          request.result.close();
          dbPromise = null;
        };
        resolve(request.result);
      };
      request.onerror = () => reject(request.error ?? new Error('IndexedDB no disponible'));
      request.onblocked = () => reject(new Error('IndexedDB bloqueada'));
    } catch (error) {
      reject(error instanceof Error ? error : new Error('IndexedDB no disponible'));
    }
  });
  // Un fallo no se queda guardado: la siguiente llamada lo intenta de nuevo.
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}

function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(MEDIA_STORE, mode);
        const request = action(transaction.objectStore(MEDIA_STORE));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error ?? new Error('Fallo de IndexedDB'));
        transaction.onabort = () => reject(transaction.error ?? new Error('Sin espacio'));
      }),
  );
}

export function newMediaKey(): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  return `m-${random}`;
}

/** Guarda un archivo y devuelve su clave. Rechaza si el navegador no tiene espacio o IndexedDB. */
export async function putMedia(blob: Blob, key: string = newMediaKey()): Promise<string> {
  await run('readwrite', (store) => store.put(blob, key));
  forgetUrl(key);
  return key;
}

/** Archivo guardado con esa clave, o `null` si no existe o no se puede leer. */
export async function getMedia(key: string): Promise<Blob | null> {
  try {
    const value = await run<unknown>('readonly', (store) => store.get(key));
    return value instanceof Blob ? value : null;
  } catch {
    return null;
  }
}

/** Borra el archivo y revoca su dirección `blob:` si se había creado. */
export async function deleteMedia(key: string): Promise<void> {
  forgetUrl(key);
  try {
    await run('readwrite', (store) => store.delete(key));
  } catch {
    // Si no se pudo borrar queda un archivo huérfano; no rompe nada.
  }
}

// ── Direcciones `blob:` ─────────────────────────────────────────────────────

const urls = new Map<string, string>();
const loading = new Map<string, Promise<string | null>>();
const missing = new Set<string>();
const listeners = new Set<() => void>();
let urlVersion = 0;

function forgetUrl(key: string): void {
  const url = urls.get(key);
  if (url) URL.revokeObjectURL(url);
  urls.delete(key);
  loading.delete(key);
  missing.delete(key);
}

/** Dirección `blob:` ya creada para esa clave. `null` si todavía no se ha cargado. */
export function peekMediaUrl(key: string): string | null {
  return urls.get(key) ?? null;
}

/**
 * Dirección `blob:` del archivo guardado. Se crea una sola vez por clave y se
 * reutiliza hasta que el archivo se borra. `null` si el archivo no existe.
 */
export function loadMediaUrl(key: string): Promise<string | null> {
  const ready = urls.get(key);
  if (ready) return Promise.resolve(ready);
  if (missing.has(key)) return Promise.resolve(null);
  const current = loading.get(key);
  if (current) return current;

  const task = getMedia(key).then((blob) => {
    // Si mientras tanto se borró o se reemplazó, este resultado ya no vale.
    if (loading.get(key) !== task) return urls.get(key) ?? null;
    loading.delete(key);
    if (!blob) {
      missing.add(key);
      return null;
    }
    const url = URL.createObjectURL(blob);
    urls.set(key, url);
    urlVersion += 1;
    listeners.forEach((listener) => listener());
    return url;
  });
  loading.set(key, task);
  return task;
}

/** Avisa cada vez que una dirección `blob:` nueva queda lista. Devuelve cómo dejar de escuchar. */
export function subscribeMediaUrls(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Número que sube cuando hay direcciones nuevas: para `useSyncExternalStore`. */
export function mediaUrlVersion(): number {
  return urlVersion;
}

// ── Limpieza ────────────────────────────────────────────────────────────────

export const PREVIOUS_KEY = 'studio:previous';

/** Id del borrador que estaba abierto antes de importar o abrir uno compartido. */
export function readPreviousId(
  storage: StorageLike | null = browserStorage('localStorage'),
): string | null {
  try {
    return storage?.getItem(PREVIOUS_KEY) ?? null;
  } catch {
    return null;
  }
}

export function writePreviousId(
  id: string | null,
  storage: StorageLike | null = browserStorage('localStorage'),
): void {
  try {
    if (id) storage?.setItem(PREVIOUS_KEY, id);
    else storage?.removeItem(PREVIOUS_KEY);
  } catch {
    // Sin almacenamiento no hay borrador anterior que recordar.
  }
}

/** Borrador guardado con ese id, ya validado. */
export function readDraft(
  id: string,
  storage: StorageLike | null = browserStorage('localStorage'),
): StudioDraft | null {
  try {
    const raw = storage?.getItem(draftKey(id));
    if (!raw) return null;
    const parsed = parseDraftJson(raw);
    return parsed.ok ? parsed.draft : null;
  } catch {
    return null;
  }
}

/** Textos JSON de todos los borradores guardados en este navegador. */
function storedDraftTexts(): string[] {
  try {
    const storage = window.localStorage;
    const texts: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(DRAFT_KEY_PREFIX)) texts.push(storage.getItem(key) ?? '');
    }
    return texts;
  } catch {
    return [];
  }
}

/**
 * Borra de IndexedDB los archivos a los que ya no apunta ningún borrador
 * guardado (por ejemplo, música que se subió y se cambió por otra). `keep`
 * protege claves recién creadas que todavía no llegan al borrador.
 */
export async function pruneMedia(keep: readonly string[] = []): Promise<number> {
  try {
    const texts = storedDraftTexts();
    const stored = await run<IDBValidKey[]>('readonly', (store) => store.getAllKeys());
    const orphans = stored.filter(
      (key): key is string =>
        typeof key === 'string' &&
        !keep.includes(key) &&
        // La clave aparece tal cual en el JSON de quien la usa: `"idb:<clave>"`.
        !texts.some((text) => text.includes(`idb:${key}"`)),
    );
    await Promise.all(orphans.map((key) => deleteMedia(key)));
    return orphans.length;
  } catch {
    return 0;
  }
}
