/**
 * Compartir estructura entre dos versiones de unos datos.
 *
 * `reuse(prev, next)` devuelve algo igual a `next`, pero usando los objetos y
 * listas de `prev` en todo lo que no cambió. Si nada cambió, devuelve `prev`.
 *
 * Sirve en la vista previa: el borrador llega entero con cada mensaje, y las
 * piezas rehacen su animación cuando reciben un objeto nuevo. Con esto, un
 * mensaje repetido no las toca y un cambio pequeño solo renueva lo que cambió.
 */
const isPlain = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function reuse<T>(prev: unknown, next: T): T {
  if (Object.is(prev, next)) return next;

  if (Array.isArray(prev) && Array.isArray(next)) {
    let same = prev.length === next.length;
    const out = next.map((item: unknown, index) => {
      const shared = reuse(prev[index], item);
      if (shared !== prev[index]) same = false;
      return shared;
    });
    return (same ? prev : out) as T;
  }

  if (isPlain(prev) && isPlain(next)) {
    const keys = Object.keys(next);
    let same = Object.keys(prev).length === keys.length;
    const out: Record<string, unknown> = {};
    for (const key of keys) {
      const shared = reuse(prev[key], next[key]);
      if (!Object.hasOwn(prev, key) || shared !== prev[key]) same = false;
      out[key] = shared;
    }
    return (same ? prev : out) as T;
  }

  return next;
}
