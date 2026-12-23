/**
 * Geometría de Piedra: los arcos, los numerales romanos y los tiempos de la
 * apertura y del recorrido por la nave. Todo puro, para probarlo sin navegador.
 */

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Avance de 0 a 1 dentro del tramo `[from, to]`. */
export const ramp = (progress: number, from: number, to: number) =>
  clamp01((progress - from) / (to - from));

const round = (value: number, digits = 3) => Number(value.toFixed(digits));

const ROMAN: readonly (readonly [number, string])[] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** Numeral romano (1–3999). Fuera de ese rango devuelve el número tal cual. */
export function roman(value: number): string {
  if (!Number.isInteger(value) || value < 1 || value > 3999) return String(value);
  let rest = value;
  let numeral = '';
  for (const [amount, letters] of ROMAN) {
    while (rest >= amount) {
      numeral += letters;
      rest -= amount;
    }
  }
  return numeral;
}

// ── Arcos ───────────────────────────────────────────────────────────────────

/** Lienzo de todos los arcos: 600 × 1000, con el vano centrado. */
export const VIEW = { width: 600, height: 1000 } as const;
/** El vano del arco: ancho, alto y centro, en unidades del lienzo. */
export const DOOR = { width: 420, height: 760, cx: 300, cy: 500 } as const;

/** Cuánto de un cuarto de círculo cubre el tirador de una curva de Bézier. */
const KAPPA = 0.5523;
const n = (value: number) => round(value, 1);

/**
 * Vano de medio punto (rectángulo rematado en semicírculo) como trazo SVG.
 * Siempre con la misma secuencia de comandos (M L C C L C C Z), la misma que
 * `sealPath`: así MorphSVG lleva uno al otro punto por punto.
 */
export function archPath(
  width: number = DOOR.width,
  height: number = DOOR.height,
  cx: number = DOOR.cx,
  cy: number = DOOR.cy,
): string {
  const r = width / 2;
  const left = cx - r;
  const right = cx + r;
  const top = cy - height / 2;
  const bottom = cy + height / 2;
  const spring = top + r;
  const k = r * KAPPA;
  return [
    `M${n(left)} ${n(bottom)}`,
    `L${n(left)} ${n(spring)}`,
    `C${n(left)} ${n(spring - k)} ${n(cx - k)} ${n(top)} ${n(cx)} ${n(top)}`,
    `C${n(cx + k)} ${n(top)} ${n(right)} ${n(spring - k)} ${n(right)} ${n(spring)}`,
    `L${n(right)} ${n(bottom)}`,
    `C${n(right - r / 3)} ${n(bottom)} ${n(cx + r / 3)} ${n(bottom)} ${n(cx)} ${n(bottom)}`,
    `C${n(cx - r / 3)} ${n(bottom)} ${n(left + r / 3)} ${n(bottom)} ${n(left)} ${n(bottom)}`,
    'Z',
  ].join('');
}

/** El sello redondo del monograma, con la misma secuencia de comandos que `archPath`. */
export function sealPath(radius = 96, cx: number = DOOR.cx, cy: number = DOOR.cy): string {
  const k = radius * KAPPA;
  const left = cx - radius;
  const right = cx + radius;
  const top = cy - radius;
  const bottom = cy + radius;
  return [
    `M${n(left)} ${n(cy)}`,
    `L${n(left)} ${n(cy)}`,
    `C${n(left)} ${n(cy - k)} ${n(cx - k)} ${n(top)} ${n(cx)} ${n(top)}`,
    `C${n(cx + k)} ${n(top)} ${n(right)} ${n(cy - k)} ${n(right)} ${n(cy)}`,
    `L${n(right)} ${n(cy)}`,
    `C${n(right)} ${n(cy + k)} ${n(cx + k)} ${n(bottom)} ${n(cx)} ${n(bottom)}`,
    `C${n(cx - k)} ${n(bottom)} ${n(left)} ${n(cy + k)} ${n(left)} ${n(cy)}`,
    'Z',
  ].join('');
}

/** Donde pisa el arco: la línea del piso, en unidades del lienzo. */
export const FLOOR_Y = DOOR.cy + DOOR.height / 2;

/**
 * Muro que rodea al vano: un paño grande con el arco calado (`fill-rule:
 * evenodd`). Por defecto sigue hacia abajo y tapa todo; con `bottom` termina en
 * esa línea (el piso) y deja ver lo que hay detrás.
 */
export function wallPath(hole: string = archPath(), bottom = 1400): string {
  return `M-1000 -400H1600V${bottom}H-1000Z${hole}`;
}

/** Dovelas: las juntas que irradian del arco, entre el vano y su trasdós. */
export function voussoirPath(
  width: number = DOOR.width,
  height: number = DOOR.height,
  depth = 58,
  count = 11,
): string {
  const r = width / 2;
  const cx = DOOR.cx;
  const spring = DOOR.cy - height / 2 + r;
  const outer = r + depth;
  let d = `M${n(cx - outer)} ${n(spring)}A${n(outer)} ${n(outer)} 0 0 1 ${n(cx + outer)} ${n(spring)}`;
  for (let index = 0; index <= count + 1; index += 1) {
    const angle = Math.PI + (index / (count + 1)) * Math.PI;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    d += `M${n(cx + r * cos)} ${n(spring + r * sin)}L${n(cx + outer * cos)} ${n(spring + outer * sin)}`;
  }
  return d;
}

// ── Apertura: la luz entra por el arco ──────────────────────────────────────

export interface OpeningStage {
  /** Opacidad de la penumbra que tapa la llegada. */
  night: number;
  /** Opacidad de las iniciales dentro del sello. */
  seal: number;
  /** Opacidad del contorno (el sello que se vuelve arco). */
  outline: number;
  /** Cuánto se ha abierto la rendija de luz (0 → 1, de centro a jambas). */
  slit: number;
  /** Opacidad de la luz que llena el vano. */
  light: number;
  /** Opacidad de los nombres recortados contra la luz. */
  names: number;
  /** Opacidad del haz que cae en el piso. */
  beam: number;
  /** Escala del muro: la cámara cruza el arco. */
  push: number;
  /** Opacidad del muro. */
  wall: number;
  /** Opacidad del fondo de la llegada. */
  backdrop: number;
}

/** Cuánto crece el muro al cruzar el arco. */
const PUSH = 9;

/**
 * La apertura en un instante (`progress` de 0 a 1): penumbra, el sello se
 * vuelve arco, la luz entra por una rendija y recorta los nombres, y la cámara
 * cruza el vano hacia la invitación.
 */
export function openingStage(progress: number): OpeningStage {
  const p = clamp01(progress);
  const slit = 1 - (1 - ramp(p, 0.36, 0.56)) ** 3;
  const push = ramp(p, 0.68, 1) ** 2.4;
  const dusk = ramp(p, 0, 0.05);
  return {
    night: round(dusk * (1 - ramp(p, 0.58, 0.64))),
    seal: round(ramp(p, 0.03, 0.09) * (1 - ramp(p, 0.2, 0.28))),
    outline: round(ramp(p, 0.03, 0.09) * (1 - ramp(p, 0.6, 0.72))),
    slit: round(slit),
    light: round(ramp(p, 0.36, 0.4) * (1 - ramp(p, 0.72, 0.88))),
    names: round(ramp(p, 0.46, 0.58) * (1 - ramp(p, 0.74, 0.86))),
    beam: round(ramp(p, 0.42, 0.62) * (1 - ramp(p, 0.74, 0.9))),
    push: round(1 + push * PUSH),
    wall: round(dusk * (1 - ramp(p, 0.9, 1))),
    backdrop: p < 0.58 ? 1 : 0,
  };
}

// ── La nave: la cámara avanza por tres arcos ────────────────────────────────

/** Tamaño de cada arco en reposo: el primero está encima, el tercero al fondo. */
export const ARCH_REST = [1, 0.635, 0.403] as const;
/** Cuánto crece todo de principio a fin del recorrido. */
const TRAVEL = 4.55;
/**
 * Escala a la que un arco empieza a salir de cuadro y a la que ya se cruzó. En
 * un teléfono vertical el vano llena el ancho poco después de 1.4; con estas
 * medidas los arcos se cruzan hacia el 35 %, el 65 % y el final del recorrido,
 * y el último queda enmarcando el altar.
 */
const PASS = [1.7, 2.6] as const;

export interface ArchView {
  scale: number;
  opacity: number;
}

/**
 * Los tres arcos en un punto del recorrido (0 → 1). La escala crece de forma
 * exponencial, como al caminar hacia algo; cada arco se desvanece al cruzarlo.
 */
export function archCamera(progress: number): ArchView[] {
  const zoom = TRAVEL ** clamp01(progress);
  return ARCH_REST.map((rest) => {
    const scale = rest * zoom;
    return { scale: round(scale), opacity: round(1 - ramp(scale, PASS[0], PASS[1])) };
  });
}

/**
 * Opacidad de cada parada del recorrido. Hay `count` paradas y al final el
 * altar: cada una ocupa su tramo; la primera se ve desde el inicio y el altar
 * se queda hasta el final.
 */
export function stationOpacities(count: number, progress: number): number[] {
  const p = clamp01(progress);
  const total = Math.max(1, Math.floor(count)) + 1;
  const span = 1 / total;
  const edge = span * 0.24;
  return Array.from({ length: total }, (_, index) => {
    const start = index * span;
    const end = start + span;
    const enter = index === 0 ? 1 : ramp(p, start, start + edge);
    const leave = index === total - 1 ? 1 : 1 - ramp(p, end - edge, end);
    return round(Math.min(enter, leave));
  });
}

/** Luz del altar al fondo: crece conforme se avanza. */
export function altarGlow(progress: number): number {
  return round(0.35 + 0.65 * clamp01(progress) ** 1.5);
}
