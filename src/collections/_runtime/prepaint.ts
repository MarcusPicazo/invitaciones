export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Clave de `localStorage` donde se guarda que el invitado apagó las animaciones
 * con el interruptor de la pieza. Vale `"1"` cuando están apagadas.
 */
export const MOTION_OFF_KEY = 'motion-off';

/**
 * Se ejecuta en `<head>` antes del primer pintado. Debe decidir lo mismo que
 * `usePrefersReducedMotion`, `useMotionSwitch` y `useLiteMode`: marca
 * `data-motion="reduced"` si el sistema pide menos movimiento o el invitado
 * apagó las animaciones, y `data-lite="true"` en modo ligero.
 *
 * Para probar sin cambiar los ajustes del sistema acepta `?motion=reduced`,
 * `?motion=minimo|suave|cine` (el nivel `suave` usa el modo ligero) y `?lite=1`.
 */
export const PREPAINT_SCRIPT = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search),n=navigator,c=n.connection||{},m=q.get("motion"),o=false;try{o=localStorage.getItem("${MOTION_OFF_KEY}")==="1"}catch(e){}if(m==="reduced"||m==="minimo"||o||matchMedia("${REDUCED_MOTION_QUERY}").matches)d.setAttribute("data-motion","reduced");if(m==="suave"||q.get("lite")==="1"||c.saveData||/(^|-)2g$/.test(c.effectiveType||"")||(typeof n.deviceMemory==="number"&&n.deviceMemory<=2)||matchMedia("(prefers-reduced-data: reduce)").matches)d.setAttribute("data-lite","true")}catch(e){}})()`;
