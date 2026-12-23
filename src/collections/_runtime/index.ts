/**
 * Utilidades compartidas por las piezas de todas las colecciones.
 * Todo aquí es opcional salvo `PieceRoot`: una colección puede resolver lo demás a su manera.
 */
export { Chars, splitGraphemes } from './Chars';
export { pad, useCountdown } from './countdown';
export { Emphasis, stripEmphasis } from './Emphasis';
export {
  useFinePointer,
  useLiteMode,
  useMotionSwitch,
  usePrefersReducedMotion,
} from './environment';
export {
  loadGsap,
  loadGsapPlugin,
  useMotion,
  type GsapPluginName,
  type MotionTools,
} from './motion';
export { PieceRoot } from './PieceRoot';
export { useRsvpForm, type RsvpForm, type RsvpStatus } from './rsvp';
