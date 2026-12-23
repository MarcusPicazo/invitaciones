/**
 * Lee lo que el Estudio necesita saber de un archivo antes de guardarlo: ancho
 * y alto de una imagen; duración, tamaño y un póster (primer cuadro) de un
 * video. Todo ocurre en el navegador, con elementos fuera de pantalla.
 */

export interface ImageInfo {
  width: number;
  height: number;
}

export interface VideoInfo {
  /** `undefined` si el navegador no pudo leerla. */
  durationSeconds?: number;
  width?: number;
  height?: number;
  /** Imagen fija del video. `undefined` si no se pudo generar. */
  poster?: Blob;
}

const PROBE_TIMEOUT_MS = 10_000;
/** Lado mayor del póster, en píxeles. */
const POSTER_MAX_SIDE = 1280;

/** Tipos de audio que el Estudio acepta como música. */
export const AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/webm',
] as const;

/** Peso máximo de la música del anfitrión. */
export const AUDIO_MAX_BYTES = 10 * 1024 * 1024;
/** Peso máximo de una foto. Las del celular rondan los 3 a 8 MB. */
export const IMAGE_MAX_BYTES = 20 * 1024 * 1024;

export function isAudioType(mimeType: string): boolean {
  const base = (mimeType.split(';')[0] ?? '').trim().toLowerCase();
  return (AUDIO_TYPES as readonly string[]).includes(base);
}

/** Qué clase de medio es un archivo, según su tipo. */
export function fileKind(file: Pick<File, 'type'>): 'image' | 'video' | 'audio' | null {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  return null;
}

/** Ancho y alto de una imagen. `null` si el navegador no puede abrirla. */
export async function probeImage(file: Blob): Promise<ImageInfo | null> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      const info = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      if (info.width > 0 && info.height > 0) return info;
    } catch {
      // Algunos navegadores no decodifican así ciertos formatos: se intenta con <img>.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<ImageInfo | null>((resolve) => {
      const image = new Image();
      const timer = window.setTimeout(() => resolve(null), PROBE_TIMEOUT_MS);
      image.onload = () => {
        window.clearTimeout(timer);
        resolve(
          image.naturalWidth > 0 && image.naturalHeight > 0
            ? { width: image.naturalWidth, height: image.naturalHeight }
            : null,
        );
      };
      image.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function once(target: EventTarget, type: string, timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      window.clearTimeout(timer);
      target.removeEventListener(type, onEvent);
      target.removeEventListener('error', onError);
      resolve(ok);
    };
    const onEvent = () => done(true);
    const onError = () => done(false);
    const timer = window.setTimeout(() => done(false), timeoutMs);
    target.addEventListener(type, onEvent, { once: true });
    target.addEventListener('error', onError, { once: true });
  });
}

function canvasToJpeg(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.82);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Duración y tamaño de un video, y su póster: un cuadro cercano al inicio,
 * dibujado en un lienzo fuera de pantalla. Nunca lanza.
 */
export async function probeVideo(file: Blob): Promise<VideoInfo> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  try {
    const loaded = once(video, 'loadeddata', PROBE_TIMEOUT_MS);
    video.src = url;
    if (!(await loaded)) return {};

    const duration =
      Number.isFinite(video.duration) && video.duration > 0 ? video.duration : undefined;
    const info: VideoInfo = {
      durationSeconds: duration,
      width: video.videoWidth || undefined,
      height: video.videoHeight || undefined,
    };
    if (!video.videoWidth || !video.videoHeight) return info;

    // El primer cuadro suele ser negro: se toma uno un poco más adelante.
    const target = Math.min(0.5, (duration ?? 0) / 4);
    if (target > 0) {
      const seeked = once(video, 'seeked', 4000);
      video.currentTime = target;
      await seeked;
    }

    const scale = Math.min(1, POSTER_MAX_SIDE / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) return info;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return { ...info, poster: (await canvasToJpeg(canvas)) ?? undefined };
  } catch {
    return {};
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}
