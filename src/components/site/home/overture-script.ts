/** Llave de `sessionStorage`: la obertura ya se vio en esta sesión. */
export const OVERTURE_KEY = 'sitio:obertura';
/** Elemento que envuelve hero y obertura; su `data-obertura` dice en qué va: `activa`, `saliendo` o `vista`. */
export const OVERTURE_HOST_ID = 'portada';

/**
 * Corre antes del primer pintado (va en línea, como primer hijo del envoltorio):
 * decide si esta visita tiene obertura. Sin JavaScript no hay obertura.
 */
export const overtureScript = `(function(){var e=document.getElementById('${OVERTURE_HOST_ID}');if(!e)return;var s='vista';try{if(!sessionStorage.getItem('${OVERTURE_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&localStorage.getItem('mk:animations')!=='off')s='activa'}catch(_){}e.dataset.obertura=s})()`;
