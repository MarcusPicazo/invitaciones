import createMiddleware from 'next-intl/middleware';

import { routing } from './i18n/routing';

/**
 * Proxy (antes "middleware"): detecta el idioma y redirige `/` a `/en` (por defecto) o a `/es`
 * si el navegador prefiere español.
 */
export default createMiddleware(routing);

export const config = {
  // Aplica a todo excepto:
  // - rutas de servidor y archivos internos (`/api`, `/_next`, `/_vercel`)
  // - rutas públicas de invitados, que resuelven su propio idioma
  //   (`/e`, `/i`, `/a`, `/vivo`), demos a pantalla completa (`/demo`), la vista
  //   previa del Estudio (`/preview`) y páginas internas de desarrollo (`/dev`)
  // - archivos con extensión (por ejemplo `favicon.ico`)
  matcher: '/((?!api|_next|_vercel|demo/|preview/|dev/|e/|i/|a/|vivo/|.*\\..*).*)',
};
