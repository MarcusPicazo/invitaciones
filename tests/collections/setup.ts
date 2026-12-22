import { vi } from 'vitest';

/**
 * jsdom no trae todo lo que un navegador sí. Aquí se completa lo necesario para
 * montar una pieza: `matchMedia`, observadores y un lienzo que no dibuja.
 */
if (typeof window !== 'undefined') {
  const noop = () => {};

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: noop,
      removeEventListener: noop,
      addListener: noop,
      removeListener: noop,
      dispatchEvent: () => false,
    }),
  });

  class ObserverStub {
    observe = noop;
    unobserve = noop;
    disconnect = noop;
    takeRecords = () => [];
  }

  vi.stubGlobal('IntersectionObserver', ObserverStub);
  vi.stubGlobal('ResizeObserver', ObserverStub);

  // Un lienzo sin contexto: las piezas deben tolerarlo (igual que en modo ligero).
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as typeof HTMLCanvasElement.prototype.getContext;

  window.scrollTo = noop as typeof window.scrollTo;
}
