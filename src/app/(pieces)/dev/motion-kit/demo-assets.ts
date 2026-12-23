/**
 * Imágenes y sonidos de la demo, generados en el momento: la página interna no
 * depende de archivos ni de la red.
 */

const svgUri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

const TONES = [
  ['#3b2a2a', '#e8b4b8'],
  ['#2a3340', '#b9cbe0'],
  ['#3a3524', '#f3d9b1'],
  ['#2c3a30', '#bcd6bf'],
  ['#3d2c3d', '#d9b8e0'],
  ['#40302a', '#e7c0a2'],
] as const;

/** Un "retrato" de muestra: fondo, un busto y, si se pide, marcas arriba y abajo. */
export function photo(index: number, marks = false): string {
  const [dark, light] = TONES[index % TONES.length] ?? TONES[0];
  const extra = marks
    ? `<rect width="240" height="26" fill="${light}"/><rect y="374" width="240" height="26" fill="#d9a441"/>`
    : '';
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 ${marks ? 400 : 300}">` +
      `<rect width="240" height="400" fill="${dark}"/>` +
      `<circle cx="120" cy="${marks ? 160 : 120}" r="46" fill="${light}"/>` +
      `<path d="M30 ${marks ? 400 : 300} a90 ${marks ? 150 : 110} 0 0 1 180 0z" fill="${light}" opacity=".8"/>` +
      extra +
      `</svg>`,
  );
}

export const PHOTOS: string[] = Array.from({ length: 6 }, (_, index) => photo(index));

/** Cuadro `index` (0..35) de una flor que se abre. */
export function flowerFrame(index: number): string {
  const open = Math.min(1, Math.max(0, index / 35));
  const petals = Array.from({ length: 10 }, (_, petal) => {
    const angle = petal * 36 + open * 18;
    const length = 40 + open * 150;
    return `<ellipse cx="240" cy="${240 - length / 2}" rx="${10 + open * 26}" ry="${length / 2}" fill="#e8b4b8" opacity="${0.55 + open * 0.35}" transform="rotate(${angle} 240 240)"/>`;
  }).join('');
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">` +
      petals +
      `<circle cx="240" cy="240" r="${14 + open * 18}" fill="#d9a441"/></svg>`,
  );
}

const cache = new Map<string, string>();

/** Un WAV corto (8 bits, 8 kHz) como `data:` URI: un "cue" o un acorde en bucle. */
export function tone(kind: 'cue' | 'music'): string {
  const cached = cache.get(kind);
  if (cached) return cached;

  const rate = 8000;
  const seconds = kind === 'cue' ? 0.35 : 2;
  const notes = kind === 'cue' ? [880, 1320] : [220, 277.18, 329.63];
  const samples = Math.floor(rate * seconds);
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, value: string) =>
    Array.from(value).forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  for (let index = 0; index < samples; index += 1) {
    const time = index / rate;
    const envelope =
      kind === 'cue' ? Math.exp(-time * 9) : Math.sin((Math.PI * index) / samples) * 0.8;
    const wave = notes.reduce((sum, note) => sum + Math.sin(2 * Math.PI * note * time), 0);
    bytes[44 + index] = 128 + Math.round((wave / notes.length) * envelope * 90);
  }
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const uri = `data:audio/wav;base64,${btoa(binary)}`;
  cache.set(kind, uri);
  return uri;
}
