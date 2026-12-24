/** Llave de `sessionStorage`: la obertura ya se vio en esta sesión. */
export const OVERTURE_KEY = 'sitio:obertura';
/**
 * Corre antes del primer pintado (va en línea, justo después del elemento):
 * decide si esta visita tiene obertura.
 */
export const overtureScript = `(function(){var e=document.getElementById('obertura');if(!e)return;var s='vista';try{if(!sessionStorage.getItem('${OVERTURE_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&localStorage.getItem('mk:animations')!=='off')s='activa'}catch(_){}e.dataset.estado=s})()`;
