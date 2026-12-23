/**
 * Las páginas internas solo existen en desarrollo. Para que Playwright (que
 * corre contra la versión compilada) pueda abrirlas, la compilación de pruebas
 * se hace con `NEXT_PUBLIC_DEV_PAGES=1`. En producción esa variable no existe.
 */
export function devPagesEnabled(): boolean {
  return process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_DEV_PAGES === '1';
}
