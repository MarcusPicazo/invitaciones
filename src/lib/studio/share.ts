import { parseDraft, portableDraft, type ParseDraftResult } from './draft';
import type { StudioDraft } from './types';

/**
 * "Copiar enlace de vista previa": el borrador viaja dentro de la propia
 * dirección, en el fragmento `#d=…`, así que no hace falta servidor. El
 * fragmento nunca se envía al servidor: el borrador no sale del navegador de
 * quien abre el enlace.
 *
 * Formato: `<modo>.<base64url>`, con modo `z` (JSON comprimido con
 * `deflate-raw`) o `j` (JSON tal cual, para navegadores sin `CompressionStream`).
 * Los medios locales (`idb:`) no viajan: se omiten.
 */

export const SHARE_PARAM = 'd';

/** Tope del texto codificado. Un borrador real comprimido ronda los 6 KB. */
const MAX_PAYLOAD_CHARS = 400_000;
/** Tope del JSON ya descomprimido, para que un enlace malicioso no llene la memoria. */
const MAX_JSON_BYTES = 2_000_000;

export function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(text: string): Uint8Array {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

type StreamPair = { readable: ReadableStream<Uint8Array>; writable: WritableStream<BufferSource> };

/** Pasa los bytes por un flujo de (des)compresión y junta lo que sale. */
async function pipeThrough(
  bytes: Uint8Array,
  stream: StreamPair,
  maxBytes: number,
): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  // Si la entrada no es válida, el error aparece al leer: aquí solo se evita el aviso suelto.
  void writer
    .write(bytes as BufferSource)
    .then(() => writer.close())
    .catch(() => {});

  const reader = stream.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error('Demasiado grande');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

const canCompress = (): boolean =>
  typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';

const toJsonBytes = (draft: StudioDraft): Uint8Array =>
  new TextEncoder().encode(JSON.stringify(portableDraft(draft)));

/** Borrador codificado sin comprimir. Sirve en cualquier navegador y no espera a nada. */
export function encodeDraftSync(draft: StudioDraft): string {
  return `j.${toBase64Url(toJsonBytes(draft))}`;
}

/** Borrador codificado, comprimido cuando el navegador puede. */
export async function encodeDraft(draft: StudioDraft): Promise<string> {
  if (!canCompress()) return encodeDraftSync(draft);
  try {
    const packed = await pipeThrough(
      toJsonBytes(draft),
      new CompressionStream('deflate-raw') as StreamPair,
      MAX_JSON_BYTES,
    );
    return `z.${toBase64Url(packed)}`;
  } catch {
    return encodeDraftSync(draft);
  }
}

/** Lee un borrador codificado. Nunca lanza: devuelve el motivo si no se puede leer. */
export async function decodeDraft(payload: string): Promise<ParseDraftResult> {
  const match = /^([jz])\.([A-Za-z0-9_-]+)$/.exec(payload);
  if (!match || payload.length > MAX_PAYLOAD_CHARS) return { ok: false, error: 'invalid' };
  const [, mode, body] = match;
  try {
    let bytes = fromBase64Url(body ?? '');
    if (mode === 'z') {
      if (!canCompress()) return { ok: false, error: 'invalid' };
      bytes = await pipeThrough(
        bytes,
        new DecompressionStream('deflate-raw') as StreamPair,
        MAX_JSON_BYTES,
      );
    }
    if (bytes.length > MAX_JSON_BYTES) return { ok: false, error: 'invalid' };
    return parseDraft(JSON.parse(new TextDecoder().decode(bytes)) as unknown);
  } catch {
    return { ok: false, error: 'invalid' };
  }
}

/** Fragmento de la dirección que lleva el borrador: `#d=…`. */
export const shareHash = (payload: string): string => `#${SHARE_PARAM}=${payload}`;

/** Borrador codificado que trae un fragmento (`location.hash`), o `null` si no trae. */
export function readShareHash(hash: string): string | null {
  const value = new URLSearchParams(hash.replace(/^#/, '')).get(SHARE_PARAM);
  return value && value.length > 0 ? value : null;
}
