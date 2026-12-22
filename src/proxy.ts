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
  //   (`/e`, `/i`, `/a`, `/vivo`) y demos a pantalla completa (`/demo`)
  // - archivos con extensión (por ejemplo `favicon.ico`)
  matcher: '/((?!api|_next|_vercel|demo/|e/|i/|a/|vivo/|.*\\..*).*)',
};
