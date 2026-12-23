/**
 * Ilustraciones de muestra para las demostraciones del grupo B: SVG generados
 * en línea (data URI). No hay fotos reales ni archivos binarios en el repositorio.
 */
const SCENES = [
  { sky: ['#f4e1da', '#e8b4a6'], sun: '#fbf3ee', far: '#c96a4f', near: '#2b1a17' },
  { sky: ['#e3e8dc', '#b9a77a'], sun: '#f3f4ee', far: '#7c8f7a', near: '#1e2a24' },
  { sky: ['#1a2340', '#6c7a99'], sun: '#d4b46a', far: '#0c1222', near: '#060913' },
  { sky: ['#f0e4d2', '#e8846a'], sun: '#f8f2e8', far: '#2e6f8e', near: '#2a2320' },
  { sky: ['#ece8f3', '#9b8bc4'], sun: '#f6f4f9', far: '#6a5a96', near: '#231f2e' },
  { sky: ['#f6e9e5', '#d9a08f'], sun: '#fbf5f3', far: '#a8685a', near: '#2b1b1e' },
] as const;

/** Un paisaje abstracto distinto para cada `index`, como data URI. */
export function sampleArt(index: number, width = 400, height = 500): string {
  const scene = SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length] ?? SCENES[0];
  const sunX = width * (0.3 + ((index * 37) % 40) / 100);
  const sunY = height * (0.28 + ((index * 17) % 18) / 100);
  const ridge = height * (0.58 + ((index * 13) % 10) / 100);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${scene.sky[0]}"/><stop offset="1" stop-color="${scene.sky[1]}"/></linearGradient></defs>
<rect width="${width}" height="${height}" fill="url(#s)"/>
<circle cx="${sunX}" cy="${sunY}" r="${width * 0.16}" fill="${scene.sun}"/>
<path d="M0 ${ridge} C ${width * 0.25} ${ridge - height * 0.14}, ${width * 0.45} ${ridge + height * 0.05}, ${width * 0.62} ${ridge - height * 0.06} S ${width * 0.9} ${ridge - height * 0.12}, ${width} ${ridge - height * 0.02} V ${height} H 0 Z" fill="${scene.far}" opacity="0.85"/>
<path d="M0 ${ridge + height * 0.16} C ${width * 0.3} ${ridge + height * 0.04}, ${width * 0.55} ${ridge + height * 0.22}, ${width} ${ridge + height * 0.1} V ${height} H 0 Z" fill="${scene.near}"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Seis ilustraciones de muestra listas para usar. */
export const SAMPLE_ART = SCENES.map((_, index) => sampleArt(index));
