import { createNavigation } from 'next-intl/navigation';

import { routing } from './routing';

/** Versiones de `Link`, `redirect` y los hooks de navegación que respetan el idioma. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
