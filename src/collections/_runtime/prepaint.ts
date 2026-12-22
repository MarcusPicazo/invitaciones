export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Se ejecuta en `<head>` antes del primer pintado. Debe decidir lo mismo que
 * `usePrefersReducedMotion` y `useLiteMode`. Acepta `?motion=reduced` y
 * `?lite=1` para probar sin cambiar los ajustes del sistema.
 */
export const PREPAINT_SCRIPT = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search),n=navigator,c=n.connection||{};if(q.get("motion")==="reduced"||matchMedia("${REDUCED_MOTION_QUERY}").matches)d.setAttribute("data-motion","reduced");if(q.get("lite")==="1"||c.saveData||/(^|-)2g$/.test(c.effectiveType||"")||(typeof n.deviceMemory==="number"&&n.deviceMemory<=2)||matchMedia("(prefers-reduced-data: reduce)").matches)d.setAttribute("data-lite","true")}catch(e){}})()`;
