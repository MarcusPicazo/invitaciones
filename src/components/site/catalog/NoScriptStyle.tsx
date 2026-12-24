/**
 * Estilos que solo valen sin JavaScript: lo que el sitio guarda plegado (las
 * respuestas del acordeón, los capítulos en formato de historias) queda abierto
 * y en lista, para que todo el contenido se lea.
 */
const CSS = `
.st-faq__respuesta{display:block!important}
.st-faq__mas{display:none!important}
.st-col__capitulos[data-modo='lista']{height:auto!important;overflow:visible!important}
.st-col__capitulos[data-modo='lista'] .st-cap{position:static!important;visibility:visible!important;min-height:0!important}
`;

export function NoScriptStyle() {
  return <noscript dangerouslySetInnerHTML={{ __html: `<style>${CSS}</style>` }} />;
}
