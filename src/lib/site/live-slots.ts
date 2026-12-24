import type { MotionLevel } from '@/collections/_runtime/motion-kit/levels';

/**
 * Reparto de "piezas vivas" del sitio (demos dentro de un `<iframe>`).
 *
 * Nunca hay más piezas vivas a la vez que las que fija la sección 8 del
 * documento de la tanda: 2 en celular y 3 en escritorio; 1 con equipo modesto o
 * ahorro de datos (nivel `suave`) y con las animaciones apagadas (`minimo`, donde
 * además solo se enciende la que la persona pide). Cuando entra una de más, sale
 * la que lleva más tiempo encendida: vuelve a su póster.
 *
 * Puro (sin DOM): `LivePhone` lo usa con una instancia compartida.
 */
export function liveCapacity(level: MotionLevel, wide: boolean): number {
  if (level !== 'cine') return 1;
  return wide ? 3 : 2;
}

type Notify = (live: boolean) => void;

export class LiveSlots {
  private holders: { id: string; notify: Notify }[] = [];

  constructor(private capacity = 1) {}

  get size(): number {
    return this.holders.length;
  }

  has(id: string): boolean {
    return this.holders.some((holder) => holder.id === id);
  }

  /** Cambia el cupo. Si sobran piezas, salen las más antiguas. */
  setCapacity(capacity: number): void {
    this.capacity = Math.max(0, Math.floor(capacity));
    this.trim();
  }

  /**
   * Pide un lugar. `notify(true)` cuando lo tiene y `notify(false)` si otra
   * pieza se lo quita. Devuelve cómo soltarlo.
   */
  acquire(id: string, notify: Notify): () => void {
    this.holders = this.holders.filter((holder) => holder.id !== id);
    if (this.capacity > 0) {
      this.holders.push({ id, notify });
      this.trim();
      if (this.has(id)) notify(true);
    }
    return () => {
      this.holders = this.holders.filter((holder) => holder.notify !== notify);
    };
  }

  private trim(): void {
    while (this.holders.length > this.capacity) {
      const evicted = this.holders.shift();
      evicted?.notify(false);
    }
  }
}

/** Instancia única del sitio. */
export const liveSlots = new LiveSlots(1);
