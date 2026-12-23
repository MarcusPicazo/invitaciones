# Webby Awards 2025–2026 · Websites and Mobile Sites · General Desktop & Mobile Sites (categorías A–F)

Investigación de técnicas de motion, scroll, transiciones e interacción de los ganadores (Webby Winner y People's Voice) y nominados más visuales. Fichas con el formato de `PLANTILLA-FICHA.md`.

**Nota de método.** Desde este entorno solo pude abrir sitios que aparecieran en resultados de búsqueda (no se pueden componer URLs ni seguir enlaces externos de las fichas Webby). Además, WebFetch devuelve el HTML renderizado como texto, así que en sitios muy dinámicos (Next/Nuxt/Webflow con WebGL) la evidencia de librerías viene de fuentes secundarias (Awwwards, Codrops, case studies). Cada ficha dice qué se pudo leer en vivo y qué no. **No se inventa ninguna técnica**: donde no hay evidencia dice "no pude verificar".

Leyenda de "Pudo leerse en vivo": **sí** = abrí la URL real y obtuve estructura/textos; **parcial** = abrí una subpágina o el texto fue muy escaso; **no** = solo fuentes secundarias.

---

# Architecture, Art & Design

## 2026

## Warhol Art — BL/S® (Blacklead Studio)

- Premio: Webby Winner · Architecture, Art & Design · 2026
- URL del sitio: https://warhol-arts.webflow.io/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/general-desktop-mobile-sites/architecture-art-design/363955/warhol-art) · Awwwards SOTD 15-mar-2025 (https://www.awwwards.com/sites/warhol-arts) · case study en Codrops escrito por el fundador de BL/S (https://tympanus.net/codrops/?p=90869) · Webflow Awards 2025
- Pudo leerse el sitio en vivo: no (dominio webflow.io no apareció en búsqueda); pero el case study de Codrops documenta el código casi pieza por pieza
- Librerías o tecnología detectadas o documentadas: **Webflow + GSAP** (SplitText, ScrollTrigger, ScrollToPlugin, `gsap.registerEffect`), Webflow Interactions ("While Scrolling in View"), JS custom mínimo, MutationObserver para lazy sections. Sin WebGL ni Three.
- Apertura / loader: preloader; al ocultarse, las letras de "WARHOL" entran una por una escalando y **ciclando colores pop** (SplitText + efecto custom `changeColor`). Un observer detecta que el preloader se fue y activa las secciones `.lazy-section`.
- Scroll: revelado de texto por caracteres (rotan + fade al entrar en viewport, ScrollTrigger); **máscara de línea sobre texto que se encoge con scrub** (`scrub: 1`); secciones Monroe y "olas" del footer animadas con Webflow "While Scrolling in View"; botón-tubo que hace smooth scroll a la siguiente sección (ScrollToPlugin, 0.5 s power2.inOut, con 1 s de delay).
- Transiciones entre páginas o secciones: single page; modal de tickets con slides que transicionan `power1.out` 0.75 s.
- Tipografía en movimiento: letras gigantes que escalan y cambian de color; en la sección Elvis el **tamaño de fuente responde a la posición X del cursor** (de ~1.375em a 2.875em); revelado carácter por carácter.
- Hover, cursor y toque: **estela de imágenes que siguen al cursor** en el footer (opacidad, escala y filtros brillo/contraste animados con GSAP); en la 404 los números se mueven con el cursor.
- WebGL / 3D / shaders / partículas: no.
- Color y composición: pop-art de alto contraste (planos saturados tipo serigrafía Warhol), tipografía display enorme, composición por "salas" de exposición. Palette exacta no documentada.
- Sonido: no documentado.
- Móvil: Awwwards puntúa Responsive 6.8/10; el listener de cursor se desactiva fuera de su sección (buen patrón para no romper táctil).
- Efecto "wow": el nombre que estalla en colores al abrir y la estela de imágenes persiguiendo al mouse.
- Aplicable a invitaciones (5): **apertura de la invitación**: nombre de los novios/quinceañera que entra letra por letra con SplitText y un ciclo de color o de brillo; **álbum**: estela de fotos que sigue al dedo/cursor sobre el footer o la sección de galería; **página del evento**: revelado de texto por caracteres al scroll y máscara de línea con scrub para el itinerario. Todo es GSAP puro (barato y corre en móvil).

## The Fabulous and Terrible Real Monsters (Monstruos fabulosos y terribles) — Prodigioso Volcán

- Premio: People's Voice · Architecture, Art & Design · 2026
- URL del sitio: https://www.prodigiosovolcan.com/pv/monstruos
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/general-desktop-mobile-sites/architecture-art-design/383587/the-fabulous-and-terrible-real-monsters)
- Pudo leerse el sitio en vivo: no (la URL no apareció en búsquedas; dos intentos)
- Librerías o tecnología detectadas o documentadas: no pude verificar.
- Apertura / loader: no pude verificar.
- Scroll: no pude verificar. Por los créditos (ilustrador Raúl Arias, escritor Mario Tascón, "Mario's Ideas Now Live Forever") es una pieza editorial ilustrada tipo bestiario, probablemente scrollytelling; no está confirmado.
- Transiciones / Tipografía / Hover / WebGL / Sonido / Móvil: no pude verificar.
- Color y composición: no pude verificar.
- Efecto "wow": no pude verificar.
- Aplicable a invitaciones (2): solo como referencia de concepto (narrativa ilustrada capítulo a capítulo). Sin evidencia técnica.

## Composites.archi — SPARKK (nominee)

- Premio: Nominee · Architecture, Art & Design · 2026
- URL del sitio: https://www.composites.archi
- Fuentes consultadas: ficha Webby · Awwwards SOTD 8-abr-2025 (https://www.awwwards.com/sites/composites-archi)
- Pudo leerse el sitio en vivo: no (no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: crédito explícito de "3D developer" (Julien Renau) y tags Awwwards **3D · Scrolling · Storytelling**; Awwwards Dev Award con Animations 8.2/10. Librería concreta no confirmada.
- Apertura / loader: elemento destacado en Awwwards "Make it a paradox" como hero (video).
- Scroll: narrativa por scroll (tag Storytelling); elemento "Feather fall" (una pluma que cae — animación ligada al avance).
- Transiciones entre páginas o secciones: dos elementos destacados llamados **"Feather transition"** y "Transition": la pluma 3D sirve de elemento compartido entre secciones/páginas.
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: no documentado.
- WebGL / 3D / shaders / partículas: sí, 3D (pluma/objetos compuestos). Móvil: Responsive 8.0/10 en Awwwards.
- Color y composición: paleta Awwwards #F18010 (naranja) sobre fondos claros; estética técnica-arquitectónica.
- Sonido: no documentado.
- Móvil: no verificado más allá del puntaje.
- Efecto "wow": la pluma que cae y "cose" las transiciones entre secciones.
- Aplicable a invitaciones (4): **apertura + transiciones**: un objeto 3D liviano (pétalo, pluma, anillo, mariposa) que cae con el scroll y sirve de transición compartida entre portada → historia → RSVP. Patrón "hero object" persistente.

## Quadplex 80 — Outpost (nominee)

- Premio: Nominee · Architecture, Art & Design · 2026
- URL del sitio: https://quadplex80.com/
- Fuentes consultadas: ficha Webby · case study del desarrollador en Contra (https://contra.com/p/AQQksNOA-quadplex80-3-d-web-experience-development)
- Pudo leerse el sitio en vivo: no (dominio no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: **Three.js + WebGL + shaders GLSL** custom ("dynamic lighting, distortion, and texture effects"), JS vanilla; sin confirmación de R3F/GSAP.
- Apertura / loader: no documentado.
- Scroll: scroll, mouse y hover alimentan la escena 3D en tiempo real ("real-time user interaction (mouse movement, hover, scroll events)").
- Transiciones entre páginas o secciones: no documentado.
- Tipografía en movimiento: no documentado; "minimal web layout".
- Hover, cursor y toque: distorsión por shader reactiva al mouse.
- WebGL / 3D / shaders / partículas: escena 3D completa custom (geometrías, cámara, render loop); el autor afirma funcionar en móvil con gestión de framerate y texturas.
- Color y composición: minimalista, "futurista y reactivo" (sin paleta documentada).
- Sonido: no documentado.
- Móvil: documentado como funcional (optimización de framerate/texturas).
- Efecto "wow": la fachada/volumen 3D que se distorsiona con el mouse.
- Aplicable a invitaciones (3): **página del evento / venue**: un plano o maqueta 3D ligera del lugar con distorsión suave al mover el dedo. Costo alto; solo para plantilla premium.

## YODEZEEN — The First The Last (nominee)

- Premio: Nominee · Architecture, Art & Design · 2026
- URL del sitio: https://yodezeen.com/
- Fuentes consultadas: sitio en vivo · ficha Webby · Awwwards Honorable Mention 23-oct-2025 (https://www.awwwards.com/sites/yodezeen)
- Pudo leerse el sitio en vivo: sí (texto; sin acceso al bundle JS)
- Librerías o tecnología detectadas o documentadas: tags Awwwards **Animation · Big Background Images · Minimal · Scrolling · Transitions · Interaction Design**. En el HTML se ve una **secuencia de imágenes cuadro a cuadro** ("desk3", image-sequence) y relojes locales en vivo por oficina. Librería no confirmada.
- Apertura / loader: hero con **video en loop a pantalla completa** + tagline en mayúsculas "ARCHITECTURE AND INTERIOR DESIGN STUDIO" y proyecto destacado (Bali Resort Residences). Hay botón "skip" (sugiere intro).
- Scroll: secuencia de imágenes scrubbed por scroll (canvas/frames), bloque de regiones con etiquetas 180°/120°/60°/0° (indica un globo o mapa que gira al cambiar de región), carrusel de proyectos.
- Transiciones entre páginas o secciones: tag "Transitions" en Awwwards; no verificado el mecanismo.
- Tipografía en movimiento: titulares todo en mayúsculas gigantes; manifiesto "WE DESIGN BESPOKE SOLUTIONS… WE STRIVE FOR PERFECTION IN EVERY DETAIL" como bloque hero.
- Hover, cursor y toque: galería con abrir/prev/next; no se documenta cursor propio.
- WebGL / 3D / shaders / partículas: no confirmado.
- Color y composición: paleta Awwwards **#F2F0F0 / #2D2A2A** (gris cálido casi blanco + carbón), theme-color #e0e0e0; fotografía arquitectónica enorme, mucho aire.
- Sonido: no.
- Móvil: no verificado.
- Efecto "wow": la secuencia de imágenes que "gira" el espacio al hacer scroll y los relojes de las seis oficinas.
- Aplicable a invitaciones (4): **página del evento**: hero de video en loop con tagline en mayúsculas y bloque "manifiesto" (la historia de la pareja) en tipografía gigante gris carbón sobre gris cálido; **sección de sedes**: tarjetas de ceremonia/recepción con "reloj local" y cuenta regresiva (mismo patrón de las oficinas).

## 2025

## includi — Junction creative + digital agency

- Premio: Webby Winner · Architecture, Art & Design · 2025
- URL del sitio: https://www.includi.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/general-desktop-mobile-sites/architecture-art-design/324148/includi, con video vertical de presentación) · Awwwards del estudio Junction (stack habitual: GSAP + Barba.js + WordPress)
- Pudo leerse el sitio en vivo: no (includi.com no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: no pude verificar para este sitio en concreto. El estudio usa GSAP y Barba.js en su propio sitio (Awwwards).
- Apertura / loader / Scroll / Transiciones / Tipografía / Hover / WebGL / Sonido / Móvil: no pude verificar. Tagline del proyecto: "Experiences Where Brands Come Alive" (includi diseña experiencias de marca/stands).
- Color y composición: no pude verificar.
- Efecto "wow": no pude verificar.
- Aplicable a invitaciones (—): sin evidencia.

## Schumacher House (3D House) — L+R con Anderson Mancini (Neotix)

- Premio: People's Voice · Architecture, Art & Design · 2025
- URL del sitio: https://3dhouse.schumacher.com/
- Fuentes consultadas: ficha Webby con créditos (3D Designer, Creative Developer Anderson Mancini) · case study L+R (https://levinriegner.netlify.app/work/schumacher-house)
- Pudo leerse el sitio en vivo: no (no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: **WebGI** (motor WebGL basado en Three.js con iluminación físicamente realista) citado por L+R; Anderson Mancini es conocido por Three.js/R3F, pero eso no lo confirma la fuente. Muebles modelados a mano.
- Apertura / loader: no documentado.
- Scroll: no es scroll-driven; es un **configurador 3D de una habitación** con vistas y ángulos distintos.
- Transiciones entre páginas o secciones: cambios de cámara entre vistas de la habitación.
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: el usuario cambia papel tapiz y tapicería en tiempo real; guarda diseños y pide muestras.
- WebGL / 3D / shaders / partículas: sí, habitación 3D con **luz natural que cambia según la hora del día**; versión móvil mostrada en el case study.
- Color y composición: interiores fotorrealistas; UI mínima.
- Sonido: no documentado.
- Móvil: existe versión móvil (capturas en case study).
- Efecto "wow": cambiar la luz del día dentro de la habitación 3D y ver el papel tapiz reaccionar.
- Aplicable a invitaciones (4): **menú de personalización**: previsualizar la invitación en una "habitación/mesa 3D" con luz de día/noche según la hora del evento; **página del evento**: vista 3D del salón con mesas (versión muy simplificada).

## Olson Kundig — Civilization (nominee)

- Premio: Nominee · Architecture, Art & Design · 2025
- URL del sitio: https://olsonkundig.com/
- Fuentes consultadas: sitio en vivo (/practice/) · Crafted with Code de los Webby (https://www.webbyawards.com/crafted-with-code/olson-kundig/) · case study WP Engine
- Pudo leerse el sitio en vivo: parcial (subpágina; el home devolvió error de carga)
- Librerías o tecnología detectadas o documentadas: **WordPress** (tema "OK-Civilization-2025"), CDN b-cdn, plugin dominant-color-images (placeholders de color dominante). El HTML trae un **aviso "Reduced Motion Detected"** con botones "Enable Motion / No Thanks" y un "Motion Toggle": el sitio tiene capa de motion opcional respetando `prefers-reduced-motion`. "Complex engineering for video content and interactivity" (lead dev).
- Apertura / loader: aviso de motion reducido al entrar si el SO lo pide.
- Scroll: **timeline dinámica y personalizada** de 60 años (monografía digital); sección "Play" tipo streaming.
- Transiciones entre páginas o secciones: no documentado.
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: no documentado.
- WebGL / 3D / shaders / partículas: no.
- Color y composición: fotografía arquitectónica, concepto "lifting the curtain" (transparencia); placeholders de color dominante mientras cargan imágenes.
- Sonido: no.
- Móvil: no verificado.
- Efecto "wow": la línea de tiempo tipo monografía.
- Aplicable a invitaciones (4): **página del evento**: "nuestra historia" como timeline scrolleable con años; **accesibilidad**: toggle de motion y placeholders de color dominante en el álbum (percepción de carga instantánea).

## Robin de Puy — American — WeTransfer (nominee)

- Premio: Nominee · Architecture, Art & Design · 2025
- URL del sitio: https://robin-de-puy-american.wetransfer.com/
- Fuentes consultadas: ficha Webby · case study del diseñador Robbie Kerr (https://www.robbiekerr.com/cases/american) · portfolio de Sofia Zymnis (creative developer)
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: no pude verificar (4 creative developers acreditados: Drima, Zymnis, Dagfinrud, Artu).
- Apertura / loader: no documentado.
- Scroll: colección de retratos en audio, video y foto de gente común en EE. UU.; lenguaje visual de **señales de carretera, marcas viales y mapas**.
- Transiciones / Tipografía / Hover / WebGL / Sonido / Móvil: no pude verificar (hay audio por concepto: "audio portraits").
- Color y composición: amarillo/negro/blanco de señalética vial (inferido del concepto; no verificado).
- Efecto "wow": no pude verificar.
- Aplicable a invitaciones (3): concepto de **álbum como road trip** (mapa + retratos con audio de invitados). Sin evidencia técnica.

## The Tremaine Collection — Synoptic Office (nominee)

- Premio: Nominee · Architecture, Art & Design · 2025
- URL del sitio: https://www.tremainecollection.org/
- Fuentes consultadas: ficha Webby
- Pudo leerse el sitio en vivo: no (no apareció en búsqueda)
- Todo lo demás: no pude verificar. Es un archivo digital de la colección de arte Tremaine (fundación); por el estudio (Synoptic Office, tipografía editorial) se espera sitio editorial de archivo, no efectista.
- Aplicable a invitaciones (1).

---

# Cultural Institutions

## 2026

## National Gallery Imaginarium — Fabrique & Q42 (Eidra)

- Premio: Webby Winner · Cultural Institutions · 2026
- URL del sitio: https://imaginarium.nationalgallery.org.uk/
- Fuentes consultadas: ficha Webby (créditos: 3D Developer Malou Sandig, Animation Development Joey Schouten, Sound Design Nick Ryan, poesía original Sir Ben Okri) · case study Q42 (https://q42.nl/en/work/imaginarium-national-gallery) · página oficial National Gallery (https://nationalgallery.org.uk/visiting/virtual-gallery/national-gallery-imaginarium)
- Pudo leerse el sitio en vivo: no (la app no apareció en búsqueda; leí la página institucional y el case study técnico)
- Librerías o tecnología detectadas o documentadas: **Three.js + React + React Three Fiber**, Micrio (zoom de alta resolución), Sanity CMS (flujo de preguntas), Firebase. Corre "incluso en móviles y tablets antiguos".
- Apertura / loader: se entra a una **Room 36 virtual** (la sala más icónica del museo) con un breve tutorial de navegación; introducción en voz del poeta Ben Okri y soundscape.
- Scroll: no es scroll; es navegación espacial libre por una sala 3D que "se vuelve más informe" cuanto más te adentras. Los cuadros **flotan por el espacio en lugar de colgar de la pared**.
- Transiciones entre páginas o secciones: al hacer clic en un cuadro **"flotas hacia dentro de la obra"** (cámara que viaja al interior) y ahí se ve en alta resolución.
- Tipografía en movimiento: UI mínima ("pocos botones", panel de información poco prominente, tono conversacional).
- Hover, cursor y toque: modo exploración disparado por botón o respondiendo una pregunta; flujo de preguntas de curadores; tras varias respuestas, **la pintura cobra vida con IA** (figuras que se mueven ligeramente + sonidos acordes, "vacas mugiendo").
- WebGL / 3D / shaders / partículas: entorno 3D completo; móvil sí.
- Color y composición: sala de museo realista que se disuelve en un espacio onírico; cuadros como objetos flotantes.
- Sonido: sí (soundscapes de Nick Ryan y poesía), es parte central.
- Móvil: sí, optimizado para dispositivos antiguos.
- Efecto "wow": volar hacia dentro de un cuadro y verlo animarse con sonido.
- Aplicable a invitaciones (5): **apertura de la invitación**: "entrar" a un salón/jardín virtual donde las fotos de la pareja flotan y al tocarlas la cámara vuela hacia dentro de la foto (R3F + Micrio-style zoom); **narración en voz** de los anfitriones como intro con soundscape; **álbum**: galería flotante 3D en lugar de grid.

## National Gallery of Art Website — National Gallery of Art (con Bluecadet)

- Premio: People's Voice · Cultural Institutions · 2026
- URL del sitio: https://www.nga.gov/
- Fuentes consultadas: sitio en vivo (subpágina de prensa) · case study Bluecadet (https://www.bluecadet.com/work/national-gallery-of-art) · nota de prensa NGA sobre los Webby
- Pudo leerse el sitio en vivo: parcial (página de prensa; el home no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: **Drupal 11** (meta generator), IIIF para imágenes, búsqueda facetada, GTM, YouTube oEmbed. Sin GSAP/Swiper visibles.
- Apertura / loader: no documentado (sitio institucional).
- Scroll: no documentado; "image-forward design system".
- Transiciones entre páginas o secciones: no documentado.
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: **ArtVibes**: mood board generado con IA a partir de obras de la colección; artículos interactivos; calendario rediseñado.
- WebGL / 3D / shaders / partículas: no.
- Color y composición: sistema de diseño nuevo "fresh visual branding", imagen protagonista.
- Sonido: no.
- Móvil: no verificado.
- Efecto "wow": ArtVibes (mood board de obras por estado de ánimo).
- Aplicable a invitaciones (3): **menú de personalización**: generador de mood board (elige 3 adjetivos → paleta + tipografía + fotos sugeridas de la plantilla), inspirado en ArtVibes; IIIF/zoom profundo para fotos de alta resolución en el álbum.

## Tracing Art — Getty & Resn (nominee)

- Premio: Nominee · Cultural Institutions · 2026
- URL del sitio: https://www.getty.edu/tracingart/
- Fuentes consultadas: sitio en vivo · case study Resn en Awwwards (https://www.awwwards.com/tracing-art.html) · ficha Webby
- Pudo leerse el sitio en vivo: sí (texto completo)
- Librerías o tecnología detectadas o documentadas: **GSAP + ScrollTrigger** (timelines por scroll), **Lenis** (smooth scroll con inercia), **Three.js** (esfera 3D de cientos de imágenes de obras), sistema de partículas custom con spritesheets, Sharp para WebP responsivos, texturas .ktx (toktx), datos JSON generados desde Google Docs vía CSV. En el HTML: imágenes `@sm.webp` por sección, aviso "rotate your device to portrait mode".
- Apertura / loader: hero "TracingArt — Millions of Resources, Spanning Five Centuries" + prompt "Scroll down"; **barra de progreso vertical con menú de capítulos expandible**.
- Scroll: scrollytelling en 3 capítulos; **línea de tiempo 1669 → 1944** de la propiedad de un cuadro (Kalf) animada por scroll; "constelaciones" de registros enlazados como data-viz.
- Transiciones entre páginas o secciones: single page; capítulos con progreso continuo.
- Tipografía en movimiento: títulos de capítulo y años grandes que aparecen con el avance (según videos del case study).
- Hover, cursor y toque: no documentado.
- WebGL / 3D / shaders / partículas: **esfera de partículas hecha de miniaturas de cuadros** (Three.js + spritesheets).
- Color y composición: fondo oscuro con imágenes de obras y acentos; no documenté hex.
- Sonido: no.
- Móvil: sí (fuerza retrato; imágenes responsivas).
- Efecto "wow": la esfera giratoria de cientos de cuadros y la línea de tiempo que "viaja" por siglos.
- Aplicable a invitaciones (5): **página del evento**: "nuestra historia" como timeline por años con ScrollTrigger + Lenis y barra de progreso vertical con capítulos (Conócenos / Ceremonia / Fiesta / RSVP); **álbum**: esfera 3D de fotos (spritesheet) como portada del álbum compartido.

## Mouthful of Dust — State Library Victoria (nominee)

- Premio: Nominee · Cultural Institutions · 2026
- URL del sitio: https://mouthfulofdust.slv.vic.gov.au/ (también https://www.slv.vic.gov.au/mouthful-of-dust/)
- Fuentes consultadas: sitio en vivo · ficha Webby · SLV Lab
- Pudo leerse el sitio en vivo: sí (texto de la pantalla de entrada y controles)
- Librerías o tecnología detectadas o documentadas: librería no visible en texto. Evidencia en HTML: **música de fondo MP3 en loop** (CloudFront), loader "Downloading scene…" con porcentaje, visor 3D con "Scroll to zoom", modos de cámara **"Manual / Cinema"**, controles Move/Zoom/Flip/Read. Se autodescribe como "cinematic web experience" con **escaneos 3D** de objetos de Ned Kelly. 9 laureles (Awwwards, W3, Good Design…).
- Apertura / loader: reconocimiento de tierras → título → "enter" + **"Use headphones for the best experience"** → aviso de contenido sensible → intro con "Skip" y temporizador → carta de autor/capítulo ("Sarah Krasnostein — The Rifle") con Play.
- Scroll: **scroll = zoom de cámara** dentro de la escena 3D; progreso 0–100 %.
- Transiciones entre páginas o secciones: capítulos por autor (5 escritores); modo "Cinema" (cámara automática) vs "Manual".
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: d-pad de movimiento, Flip (voltear objeto), Read (leer texto).
- WebGL / 3D / shaders / partículas: escaneos 3D fotogramétricos de objetos históricos.
- Color y composición: oscuro, cinematográfico (fotografía histórica B/N).
- Sonido: sí, música en loop + narración; se recomienda audífonos.
- Móvil: no verificado.
- Efecto "wow": girar un objeto real escaneado en 3D mientras un autor te lo narra.
- Aplicable a invitaciones (5): **apertura de la invitación**: la secuencia completa de entrada (pantalla "enter" + "usa audífonos" + intro con skip + música en loop) es exactamente el ritual de una invitación cinematográfica; **modo Cinema**: recorrido automático de cámara por la invitación para quien no quiere scrollear; **objeto 3D**: el anillo o la tiara escaneados (Polycam) girando con el dedo.

## Oculi Mundi — Q42 & Fabrique (honoree; incluido por su carga visual)

- Premio: Honoree · Cultural Institutions · 2026
- URL del sitio: https://oculi-mundi.com/
- Fuentes consultadas: case study Q42 (https://q42.nl/en/work/oculimundi) · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Next.js + Tailwind + TypeScript + Sanity**; animación 3D "bastante difícil de hacer fluida" (no especifican motor).
- Apertura / loader: no documentado.
- Scroll: menú = "espacio con globos" que se recorre con scroll; en Colección los mapas **flotan hacia ti al scrollear**; atlas en **carrusel 3D flotante** con slider; referencias como tarjetas flotando sobre un globo 3D.
- Transiciones entre páginas o secciones: navegación entre "entornos 3D"; exposiciones espaciales "como una exposición física pero sin paredes".
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: **cursor custom que crece en hover** y muestra un "+" cuando el enlace lleva a otro entorno 3D. Modo Exploración (inmersivo) vs Modo Investigación (grid).
- WebGL / 3D / shaders / partículas: sí (globos, carruseles, profundidad).
- Color y composición: espacio oscuro tipo cosmos con mapas antiguos iluminados.
- Sonido: no documentado.
- Móvil: no documentado.
- Efecto "wow": los mapas que vuelan hacia la cámara con el scroll.
- Aplicable a invitaciones (5): **álbum / historia**: fotos que flotan hacia el espectador conforme scrollea (z-depth por ScrollTrigger o R3F); **cursor** que crece y muestra "+" sobre fotos abribles; **doble modo** "experiencia" / "solo la info" (crucial para invitados mayores).

## 2025

## Nordiska Museet — Bazooka AB

- Premio: Webby Winner · Cultural Institutions · 2025
- URL del sitio: https://www.nordiskamuseet.se/
- Fuentes consultadas: sitio en vivo (/en/about-us/) · Awwwards inspiration "Highlights" (cards) · ficha Webby · D&AD
- Pudo leerse el sitio en vivo: sí (subpágina)
- Librerías o tecnología detectadas o documentadas: solo GTM visible; sin GSAP/Swiper en texto. Awwwards describe el bloque "Highlights" como **cards**.
- Apertura / loader: sin loader; header con "Open today 10–17", tickets, idioma.
- Scroll: página larga con **timeline de hitos 1873 → 2025** y tarjetas "Learn more".
- Transiciones: no documentado.
- Tipografía en movimiento: no documentado.
- Hover: tarjetas con imagen + enlace.
- WebGL: no.
- Color y composición: **theme-color #faf5eb** (blanco cálido tipo papel), fotografía de objetos de colección en grande, mucha legibilidad.
- Sonido: no.
- Móvil: institucional, responsivo.
- Efecto "wow": no es un sitio de efectos; gana por claridad y fotografía.
- Aplicable a invitaciones (3): paleta papel cálido #faf5eb + fotografía grande + línea de tiempo de hitos (para "nuestra historia").

## National Park Service — Life at Lewis Mountain: Shenandoah in the Jim Crow Era — Alexander & Tom

- Premio: People's Voice · Cultural Institutions · 2025
- URL del sitio: https://apps.for-review.com/nps-lewis-mountain/ (URL de la ficha Webby; también enlazado desde nps.gov/shen interactive features)
- Fuentes consultadas: ficha Webby · nota de prensa NPS (https://www.nps.gov/shen/learn/news/shenandoah-national-park-announces-new-online-interactive.htm)
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: no pude verificar. Es un "web-based curriculum" interactivo para preparatoria, desarrollado por A&T Integrated.
- Resto de campos: no pude verificar (la nota no especifica formato: scrollytelling, 360, audio…).
- Aplicable a invitaciones (1).

## Nominados 2025 (New Museum, Becoming Visible, Yitskhok Rudashevski)

- No investigados en vivo por tiempo; sitios institucionales/editoriales. Se anotan para completitud del roster: New Museum Website (New Museum), Becoming Visible (Smithsonian American Women's History Museum), Yitskhok Rudashevski (YIVO). No pude verificar técnicas.

---

# Entertainment

## 2026

## Dropbox Dash × McLaren F1 Partnership Website — Dropbox con Daybreak Studio

- Premio: Webby Winner · Entertainment · 2026 (además Honoree en Best Mobile Visual Design – Aesthetic y nominado en Mobile UX / Mobile Function / Mobile Innovation)
- URL del sitio: https://dash.dropbox.com/mclarenf1 (la URL de la ficha, /mclarenf1-awards, hoy redirige a dropbox.com)
- Fuentes consultadas: ficha Webby · Awwwards Honorable Mention 16-sep-2025 (https://www.awwwards.com/sites/dropbox-dash-x-mclaren-f1-team) · intento en vivo (redirige: el microsite fue retirado)
- Pudo leerse el sitio en vivo: no (ya no está en línea; redirige a dropbox.com)
- Librerías o tecnología detectadas o documentadas: **Webflow** (tag Awwwards); tags **Scrolling · Single page · Illustration · Transitions · Storytelling · Microinteractions**. Diseño/ingeniería por Daybreak Studio (Design Engineer acreditado).
- Apertura / loader: no documentado.
- Scroll: elementos destacados en Awwwards: **"Scroll Speedometer"** (velocímetro ligado al scroll), **"Racetrack"** (pista animada), **"Finish Line"** (scroll que remata en meta); "Security Section" con video como interacción.
- Transiciones entre páginas o secciones: single page con transiciones entre secciones (tag).
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: microinteracciones (tag).
- WebGL / 3D / shaders / partículas: no documentado (ilustración + video).
- Color y composición: papaya McLaren + negro Dropbox (por marca; no verificado en código).
- Sonido: no documentado.
- Móvil: premiado específicamente por estética móvil → la pieza fue pensada mobile-first.
- Efecto "wow": velocímetro que sube al scrollear y la pista que se recorre hasta la meta.
- Aplicable a invitaciones (5): **página del evento como "pista"**: el scroll recorre un camino ilustrado (de la casa de la novia a la iglesia y al salón) con un indicador de progreso tipo velocímetro/odómetro y "meta" en el RSVP. Hecho en Webflow/GSAP, corre bien en móvil.

## The Hollywood Reporter — The Hollywood Reporter

- Premio: People's Voice · Entertainment · 2026
- URL del sitio: https://www.hollywoodreporter.com/
- Fuentes consultadas: ficha Webby; intento de lectura en vivo bloqueado por el muro anti-bots del sitio (redirige a tollbit)
- Pudo leerse el sitio en vivo: no
- Librerías / efectos: sitio de noticias (PMC/WordPress); no es un sitio de motion. No pude verificar detalles.
- Aplicable a invitaciones (1).

## Foundation Theatres — Chook (nominee)

- Premio: Nominee · Entertainment (y Best Practices) · 2026
- URL del sitio: https://www.foundationtheatres.com.au/
- Fuentes consultadas: sitio en vivo (/about) · ficha Webby
- Pudo leerse el sitio en vivo: sí (subpágina)
- Librerías o tecnología detectadas o documentadas: imágenes por **imgix** con recorte paramétrico; GTM; sin librerías de animación visibles. Buscador con "Popular results".
- Apertura / Scroll / Transiciones / Tipografía / Hover: no documentado; sitio de venta de boletos con hero full-width, secciones Purpose/Story/Team.
- Color y composición: no verificado.
- Efecto "wow": no aplica (gana por UX/buenas prácticas).
- Aplicable a invitaciones (2): pipeline de imágenes con recorte automático (imgix/Cloudinary) para el álbum compartido.

## Ludeo® — Kue Studio (nominee)

- Premio: Nominee · Entertainment · 2026
- URL del sitio: https://business.ludeo.com (la ficha Webby apunta al case study https://www.kue.studio/ludeo)
- Fuentes consultadas: ficha Webby · case studies en Contra del equipo de Kue (https://contra.com/p/XsclLmrk-bringing-ludeos-brand-to-life-with-motion)
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Lottie (After Effects → LottieFiles)** para animaciones de marca; Squarespace/Figma en herramientas. Sin GSAP documentado.
- Resto: no documentado qué anima exactamente ("depth and energy").
- Aplicable a invitaciones (3): Lotties de marca (monograma animado, flores que se abren) exportados desde After Effects: la vía más barata para "cine" en una invitación.

## TCKR Systems × Black Mirror — Make it Social (honoree, muy visual)

- Premio: Honoree · Entertainment · 2026
- Fuentes: solo roster de la ficha de categoría. No investigado en vivo por tiempo. No pude verificar.

## 2025

## Lady Gaga — A Digital Home for a Global Pop Icon — Morningview, Commerce-UI & Yung Studio

- Premio: Webby Winner + People's Voice · Entertainment · 2025 (y People's Voice en Music)
- URL del sitio: https://www.ladygaga.com/us-en/
- Fuentes consultadas: ficha Webby · case study Commerce-UI (https://commerce-ui.com/work/official-lady-gaga-shopify-hydrogen-website) · Mux blog · GDUSA (https://gdusa.com/rebuilding-ladygaga-com-for-deeper-fan-engagment/) · Communication Arts webpick
- Pudo leerse el sitio en vivo: no (el home no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: **Shopify Hydrogen** (headless), **Sanity** (varias versiones de home simultáneas), **Mux** (video 4K como "parte de la UI"), diseño Yung Studio; librería de animación no confirmada.
- Apertura / loader: home **video-first**: la portada se cambia para cada lanzamiento (p. ej. "Abracadabra" con su video). "Video is the heartbeat": splash, fondos y elementos interactivos en video.
- Scroll: no documentado.
- Transiciones entre páginas o secciones: **"directional sliding, visual expansion, and multiple viewing formats"** (GDUSA).
- Tipografía en movimiento: no documentado; márgenes apretados y ventanas de contenido expansivas inspiradas en galerías.
- Hover, cursor y toque: en merch el fan puede **ajustar la escala del contenido, activar clips de sonido y encender "mood lighting"**; fondos degradados personalizables por producto; "subtle interactive elements that respond to product themes".
- WebGL / 3D / shaders / partículas: **presentación 3D de álbumes con reproductor integrado** (sección Music), 3D product imagery con plantillas de modelos y librerías de materiales reutilizables; en móvil se codificó aparte para emular la experiencia.
- Color y composición: sistema de diseño que **cambia por "era"** visual; estética "bold, shapeshifting, never static".
- Sonido: sí, clips de sonido activables por el usuario.
- Móvil: mobile-first; versión móvil propia del 3D.
- Efecto "wow": el estante 3D de discos con el player y la portada que es un video distinto cada semana.
- Aplicable a invitaciones (5): **sistema de "eras" = sistema de temas** por plantilla (la misma estructura cambia paleta, tipografía y video según el tema del evento); **álbum/música**: carrusel 3D de "discos" = playlist de la boda con reproductor; **"mood lighting"**: toggle de luz cálida/fría sobre las fotos; **video como UI** (loop corto en el hero que cambia por sección, servido por Mux/Cloudflare Stream).

## 100 Best Albums — Apple (nominee)

- Premio: Nominee · Entertainment · 2025
- URL del sitio: https://100best.music.apple.com/
- Fuentes consultadas: sitio en vivo (página de álbum #11) · newsroom Apple
- Pudo leerse el sitio en vivo: sí (texto; render SSR básico)
- Librerías o tecnología detectadas o documentadas: no visibles; hay un identificador "ASE.Web.Music.100BestAlbums.Volume.Mute" (control de **volumen/mute**: hay audio en la experiencia) y "NEXT" para avanzar de álbum en álbum.
- Apertura / loader: no documentado.
- Scroll: lista de 100 álbumes revelados por días; navegación lineal "NEXT".
- Transiciones: no documentado (presumiblemente portada a portada).
- Tipografía en movimiento: titulares editoriales por álbum; copy breve ("Songs that somehow outshine the melodrama that forged them").
- Hover: no documentado.
- WebGL: no.
- Color y composición: portada de álbum protagonista + tipografía Apple.
- Sonido: sí (mute control).
- Móvil: sí.
- Efecto "wow": el countdown de 100 → 1 con una portada gigante por día.
- Aplicable a invitaciones (3): **cuenta regresiva editorial** (un recuerdo/foto por día hasta la boda, con "NEXT") y mute global persistente.

## Google I/O Demos — HELLO MONDAY/DEPT® (nominee)

- Premio: Nominee · Entertainment · 2025
- URL del sitio: https://sweetjellybeans.com/award-cases/google-io-demos/ (case) · showcase https://thewebshowcase.withgoogle.com
- Fuentes consultadas: ficha Webby · artículo Hello Monday "The web can do what?!"
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **WebGL** como realce híbrido 2D/3D, exploración de **WebGPU**, Web Share API (tarjeta nativa de compartir en el teléfono), generación de clips de audio/video en el navegador para compartir.
- Resto: no documentado por demo.
- Aplicable a invitaciones (4): **Web Share API** para que el invitado comparta la invitación con la hoja nativa del teléfono; clips de video/audio generados en el navegador (p. ej. tu "video-RSVP").

## Official Star Wars Website (Lucasfilm) y WOW Media (WONDERLAND) — nominees 2025

- No investigados en vivo por tiempo. Star Wars: portal de contenido; WOW Media: estudio WONDERLAND (Ámsterdam) conocido por WebGL, pero sin evidencia para este sitio. No pude verificar.

---

# Events

## Roster

- La página de categoría Events no apareció en ningún resultado de búsqueda (la galería Webby carga por JS y las URLs no se pueden componer). Verifiqué por fuentes externas que **Telefónica — 100 years (Hanzo Studio) fue Webby Winner de Events 2025** (blog oficial de Telefónica); su ficha completa está en Corporate Communications 2025. Además un nominado 2025 (abajo). El People's Voice 2025 y los ganadores 2026 de Events quedan **pendientes de verificar**.

## Safe Events Global — GRANITE (nominee)

- Premio: Nominee · Events · 2025
- URL del sitio: https://safeevents.ie/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/general-desktop-mobile-sites/events/324325/safe-events-global-by-granite)
- Pudo leerse el sitio en vivo: no
- Resto: no pude verificar (plataforma de seguridad para eventos; no es sitio de motion).
- Aplicable a invitaciones (1).

---

# Fashion, Style & Beauty

## 2026

## Audemars Piguet — The House of Wonders — makemepulse

- Premio: Webby Winner · Fashion, Style & Beauty · 2026
- URL del sitio: https://150years.audemarspiguet.com/ (rooms: /en#/rooms)
- Fuentes consultadas: ficha Webby · case study makemepulse (https://www.makemepulse.com/case-study/audemars-piguet-the-house-of-wonders) · Awwwards SOTD 20-dic-2025 + Developer Award (https://www.awwwards.com/sites/the-house-of-wonders) · LBB · Codrops (perfil makemepulse 2026)
- Pudo leerse el sitio en vivo: no (app WebGL; dominio no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: **WebGL en tiempo real + CGI** (tags Awwwards: 3D, WebGL, Experimental, Storytelling, Microinteractions); makemepulse usa motor propio sobre Three.js habitualmente (no confirmado para este sitio). Dev Award Animations 7.6.
- Apertura / loader: no documentado en detalle; la casa se presenta como edificio de **20 habitaciones interactivas**.
- Scroll: elemento "Main scroll" (video "Scroll_rooms"): el scroll recorre verticalmente la casa habitación por habitación (telescopio a la luna, mecanismo de engranajes en espiral, bóveda con brazos robóticos, biblioteca con papeles flotando y reloj de bolsillo suspendido, cuarto rosa con neón "THE BEAT GOES ON").
- Transiciones entre páginas o secciones: cámara 3D entre habitaciones; cada cuarto es una escena.
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: micro-interacciones "inspiradas en la precisión relojera"; juegos (Rabbit Racer), quizzes, "Beating Heart", **parches bordados coleccionables** ("THE STARGAZER", "THE WANDERER") como recompensa de gamificación.
- WebGL / 3D / shaders / partículas: sí, todo el sitio; móvil responsivo 7.4/10 en Awwwards.
- Color y composición: paleta Awwwards **#152A43 (azul noche) + #FFFFFF**; luz cálida de interiores CGI, neón rosa en una sala.
- Sonido: sección "Celebrating 150 in music" (video); música presente (no documentado el toggle).
- Móvil: sí.
- Efecto "wow": bajar por el edificio y entrar a cuartos que son mini-juegos; 10 min de permanencia promedio, 400k visitas.
- Aplicable a invitaciones (5): **invitación como "casa"**: cada piso/habitación = sección (Historia, Ceremonia, Fiesta, Mesa de regalos, RSVP) recorrida por scroll vertical con cámara; **gamificación**: parches/insignias que el invitado colecciona (confirmó asistencia, eligió menú, subió foto) y se muestran en su "pase"; paleta azul noche + blanco para bodas de noche.

## lululemon — BASIC/DEPT®

- Premio: People's Voice · Fashion, Style & Beauty · 2026
- URL del sitio: https://www.lululemon.com/
- Fuentes consultadas: ficha de categoría Webby · reseña DesignRush (actualizada 2025)
- Pudo leerse el sitio en vivo: no (ecommerce grande; no intenté por tiempo)
- Librerías o tecnología detectadas o documentadas: no pude verificar.
- Scroll: imágenes que **suben al entrar en viewport** (reveal).
- Hover, cursor y toque: al pasar sobre un producto las **fotos ciclan rápidamente** (hover-cycle).
- Color y composición: base blanca "shocking white", monocromático, fotografía HD en filas coordinadas.
- Resto: no verificado.
- Aplicable a invitaciones (3): hover-cycle de fotos en tarjetas del álbum (desktop) y reveal ascendente por fila.

## Nite Riot — BL/S® (nominee)

- Premio: Nominee · Fashion, Style & Beauty · 2026
- URL del sitio: https://www.nite-riot.com/
- Fuentes consultadas: Awwwards SOTD 23-abr-2025 (https://www.awwwards.com/sites/nite-riot) · case study Codrops por el fundador de BL/S (https://tympanus.net/codrops/2025/04/15/nite-riot-minimalism-gets-a-wild-side/) · ficha Webby
- Pudo leerse el sitio en vivo: no; pero el case study es exhaustivo
- Librerías o tecnología detectadas o documentadas: **Webflow (CMS) + GSAP + ScrollTrigger + Barba.js (transiciones) + Lenis (smooth scroll) + Embla (slider) + Glightbox (video fullscreen)**; animaciones prototipadas en Figma y After Effects; compresión con Handbrake/Picflow/tinypng. Easings propios: `easeSlowStartFastEnd: cubic-bezier(0.2,0,0.1,1)`, `easeFastStartSmoothEnd: cubic-bezier(0.75,0,0,1)`, `easeHeadings: cubic-bezier(0.75,0,0,0.35)`.
- Apertura / loader: **preloader "la obertura de la experiencia"** (elemento destacado en Awwwards).
- Scroll: **scroll infinito** entre casos (Barba + Lenis), **casos en horizontal en desktop**, parallax en H1/medios/bloque "next case"; About con reveals ScrollTrigger.
- Transiciones entre páginas o secciones: Barba.js + GSAP globales con reveals de entrada; transición por tabs, transición por scroll al siguiente caso y transición al volver (back button).
- Tipografía en movimiento: títulos con **mix-blend-mode: difference** ("Difference Mode") en logo, hovers y tipografía; un único toggle invierte dark/light sin hojas de estilo separadas.
- Hover, cursor y toque: items de la lista Work con highlight y fondo en transición; **hover sobre el logo revela easter eggs**; 404 con bloque que sigue al cursor (desktop) y que en móvil/tablet se mueve con **Device Orientation API**.
- WebGL / 3D / shaders / partículas: no (todo CSS/GSAP). Página "Inspired": **canvas de imágenes flotantes arrastrables que invierten color**, vanilla JS.
- Color y composición: **#FCFAF5 (marfil) + #000000**; minimalismo con "lado salvaje".
- Sonido: no documentado.
- Móvil: Embla cambia imágenes; About rota imágenes automáticamente; Responsive 8/10.
- Efecto "wow": la transición infinita de caso en caso y el logo en modo diferencia que "come" el fondo.
- Aplicable a invitaciones (5): **transición entre invitación → página del evento → álbum** con Barba + GSAP y scroll infinito (la invitación "no termina", fluye a la galería); **mix-blend-mode difference** para el monograma sobre fotos; **Device Orientation** para que el monograma o el confeti se incline con el teléfono; librería de easings propia (copiar los tres cubic-bezier).

## Saint Laurent — AREA 17 (nominee)

- Premio: Nominee · Fashion, Style & Beauty · 2026
- URL del sitio: https://www.ysl.com/
- Fuentes consultadas: ficha de categoría Webby; búsqueda sin case study localizable
- Pudo leerse el sitio en vivo: no
- Resto: no pude verificar (ecommerce de lujo; AREA 17 suele trabajar con Vue/Nuxt y motion sobrio).
- Aplicable a invitaciones (2).

## Urban Jürgensen — DLG (Digital Luxury Group) con Numbered (nominee)

- Premio: Nominee · Fashion, Style & Beauty · 2026
- URL del sitio: https://urbanjurgensen.com/
- Fuentes consultadas: Awwwards SOTD 30-oct-2025 (https://www.awwwards.com/sites/urban-jurgensen) · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **WebGL, Vercel, Sanity** (tags Awwwards); tags Animation · Infinite Scroll · Parallax · Storytelling.
- Apertura / loader: elemento "**Unconventional text loading**" (About): el texto carga de forma no convencional como transición.
- Scroll: **scroll infinito vertical** en home, **scroll infinito horizontal** en página de producto UJ-2, "Scroll based surprises" (sorpresas disparadas por scroll), parallax.
- Transiciones: menú interactivo; carga de texto como transición.
- Tipografía en movimiento: sí (text loading); tipografía premiada en D&AD.
- Hover, cursor y toque: **3D Watch Interaction** en producto UJ-1 (reloj 3D manipulable).
- WebGL: sí (reloj 3D).
- Color y composición: **#f8f5f0 (hueso) + #040810 (negro azulado)**.
- Sonido: no documentado.
- Móvil: elemento "Mobile" destacado; Responsive 7.2.
- Efecto "wow": el reloj 3D y el texto que "carga" de forma rara.
- Aplicable a invitaciones (4): **carga de texto no convencional** para el nombre en la apertura; **scroll infinito horizontal** para la galería de fotos; paleta hueso + negro azulado (muy "boda clásica").

## 2025

## ARK8 — Build in Amsterdam

- Premio: Webby Winner · Fashion, Style & Beauty · 2025 (también premiado 2024 en Best Navigation/Structure)
- URL del sitio: https://ark8.net/
- Fuentes consultadas: Dutch Digital Design (https://dutchdigital.design/cases/ark8-by-build-in-amsterdam) · Awwwards inspiration "product cards interaction" · Build in Amsterdam case · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Next.js + Shopify + GSAP (máscaras) + Framer Motion (animaciones) + Styled-components + Storybook + Storyblok CMS**.
- Apertura / loader: no documentado.
- Scroll: no documentado.
- Transiciones entre páginas o secciones: **paneles que "morfan" a su lugar al abrirse; transiciones que pueden "glitchear"**; estética de interfaz de videojuego.
- Tipografía en movimiento: **texto que aparece escalonado (stagger) como interfaz de computadora antigua**; wordmark cambiante basado en fuente con monograma de infinito; tipografías "timeless with a touch of retro".
- Hover, cursor y toque: interacción en tarjetas de producto (video en Awwwards; comportamiento no descrito por texto).
- WebGL / 3D: no documentado.
- Color y composición: formas angulares tipo HUD; PDP como **pantalla de selección de personaje**; modelos como héroe.
- Sonido: no documentado.
- Móvil: layout móvil mostrado.
- Efecto "wow": la PDP que parece "elige tu personaje".
- Aplicable a invitaciones (4): **RSVP como "selección de personaje"** (cada invitado elige su avatar/mesa/menú en una pantalla tipo videojuego, para XV años); texto que aparece con stagger tipo terminal para invitaciones con tema gamer/anime; paneles que morfan al abrirse (GSAP + máscaras).

## telfar.net — TELFAR

- Premio: People's Voice · Fashion, Style & Beauty · 2025
- URL del sitio: https://telfar.net/
- Fuentes consultadas: ficha de categoría Webby; búsquedas (Telfar TV en Webflow, notas de prensa)
- Pudo leerse el sitio en vivo: no
- Resto: no pude verificar (tienda Shopify con "Telfar TV", canal de video en loop con drops).
- Aplicable a invitaciones (2): idea de "canal de TV" en loop con momentos de la pareja (sin evidencia técnica).

## Moncler — City of Genius — R/GA (nominee)

- Premio: Nominee · Fashion, Style & Beauty · 2025
- URL del sitio: https://www.moncler.com/en-it/genius.html
- Fuentes consultadas: LBB (https://lbbonline.com/news/rga-emea-partners-with-moncler-on-launch-of-the-city-of-genius) · iF Design · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías: no documentadas.
- Scroll / navegación: **skyline virtual** donde cada colaborador tiene su "barrio"; renders HD; la ciudad **crece** con cada lanzamiento; mapa digital a medida para el evento físico de Shanghái.
- Resto: no verificado.
- Aplicable a invitaciones (3): **mapa/ciudad ilustrada** del evento que crece conforme se acerca la fecha (se "encienden" lugares: despedida, ceremonia, fiesta).

## He Spoke Style (Article) e InStyle (People Inc.) — nominees 2025

- Sitios editoriales/medios; no investigados en vivo. No pude verificar.

---

# Food & Drink

## 2026

## Savor — Resn

- Premio: Webby Winner · Food & Drink · 2026
- URL del sitio: https://savor.it/
- Fuentes consultadas: ficha Webby · case study Resn en Awwwards "Savor: Reimagining the Future of Fat" 3-dic-2025 (https://www.awwwards.com/savor-reimagining-the-future-of-fat.html) · Codrops perfil Resn 2026
- Pudo leerse el sitio en vivo: no (dominio no apareció en búsqueda); case study muy técnico
- Librerías o tecnología detectadas o documentadas: **GSAP** (motor de scroll), **Rive** (la mayoría de los componentes de motion storytelling y diagramas por scroll, con texto e imágenes dentro de Rive), **WebGL + TWGL.js** (logo y transición "burbuja"), **Lenis** (smooth scroll y sincronía), headless CMS, **"WebGL Layer System"** propio para gestionar contextos GPU dinámicos en un solo contexto compartido.
- Apertura / loader: hero full-width con fotografía macro de alimento y una declaración grande sobre emisiones.
- Scroll: **diagramas controlados por scroll** (Rive animado, devs sincronizan scroll + parallax); "adaptive storytelling".
- Transiciones entre páginas o secciones: **"Bubble transition"**: un barrido orgánico entre secciones formado por dos curvas Bézier, renderizado en WebGL (TWGL) y sincronizado con scroll y z-depth. Probaron Rive y se arrastraba al dibujar muchos píxeles; WebGL puro apilaba contextos por el CMS dinámico; la solución fue un único contexto compartido.
- Tipografía en movimiento: tratamientos tipográficos grandes; **logo que "cuaja"** (mantequilla derritiéndose en reversa) en footer y menú móvil: hecho con **SDF (signed distance field) del logo transicionado en el fragment shader**; descartaron filtros CSS (distorsión, lentitud) y Rive SVG (perdía nitidez).
- Hover, cursor y toque: no documentado.
- WebGL / 3D / shaders / partículas: shaders 2D (SDF, burbuja); "top-tier performance across devices".
- Color y composición: calidez, fotografía macro, tono rico/sensorial (sin hex).
- Sonido: no documentado.
- Móvil: logo reveal también en menú móvil.
- Efecto "wow": la transición de burbuja entre secciones y el logo que se cuaja.
- Aplicable a invitaciones (5): **transición de burbuja/líquido entre secciones** (champaña, miel, cera de sello) con un shader 2D barato en un solo canvas; **monograma que "cuaja"** con SDF para la apertura; **Rive** para ilustraciones narrativas (flores, anillos) controladas por scroll sin JS pesado; todo sobre GSAP + Lenis.

## Seedlip Drinks — UNRVLD (nominee)

- Premio: Nominee · Food & Drink · 2026
- URL del sitio: https://www.seedlipdrinks.com/
- Fuentes consultadas: ficha Webby (créditos UNRVLD: UX, UI, frontend, solution architect) · case study UNRVLD (https://www.unrvld.com/work/seedlip) · Awwwards (la ficha existente es del sitio 2018 de Rotate°, no del rediseño de UNRVLD)
- Pudo leerse el sitio en vivo: no
- Librerías: no verificadas para el rediseño 2025 (sitio global de comercio).
- Resto: no pude verificar. (Sitio 2018: Vue.js + Shopify, paleta #49c5b6 menta.)
- Aplicable a invitaciones (2).

## 2025

## Gelato La Boca — Matchbox Studio (con Cos.Codes)

- Premio: Webby Winner · Food & Drink · 2025
- URL del sitio: https://gelatolaboca.com/
- Fuentes consultadas: ficha Webby (créditos: ilustrador Kyle Steed, dev Cosme Olivas) · Crafted with Code (https://www.webbyawards.com/crafted-with-code/gelato-la-boca/) · WP Engine case study · Awwwards inspiration "Cursor trail" y "Layered cards"
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **WordPress (WP Engine)**, sistema de diseño por componentes; "3D elements and motion" sin nombrar librería.
- Apertura / loader: no documentado.
- Scroll: **"Layered cards"** (tarjetas apiladas/en capas, elemento destacado en Awwwards).
- Transiciones: no documentado.
- Tipografía: no documentado (ilustración protagonista, energía de La Boca, Buenos Aires).
- Hover, cursor y toque: **"Cursor trail"** (estela que sigue al cursor, elemento destacado en Awwwards); interacciones para "explorar sabores".
- WebGL / 3D: elementos 3D ligeros sin comprometer rendimiento.
- Color y composición: colores de barrio La Boca (inferido del concepto; sin hex verificados), ilustración.
- Sonido: no documentado.
- Móvil: requerido "seamless" desktop/móvil.
- Efecto "wow": la estela del cursor y las tarjetas en capas al scrollear.
- Aplicable a invitaciones (4): **tarjetas en capas** (stack cards con ScrollTrigger pin) para el itinerario del evento; **estela de cursor** festiva (confeti, pétalos) en la portada.

## Din Tai Fung — Planetary

- Premio: People's Voice · Food & Drink · 2025
- URL del sitio: https://dtf.com/us
- Fuentes consultadas: sitio en vivo · ficha Webby
- Pudo leerse el sitio en vivo: sí
- Librerías o tecnología detectadas o documentadas: **Next.js** (`/_next/image`, `next-size-adjust`); sin GSAP/Lenis/Three visibles en texto.
- Apertura / loader: hero con H1 "Din Tai Fung" + tagline "Shaped by tradition, crafted by hand" y dos imágenes.
- Scroll: secciones editoriales (gifting, locations, newsletter "Bao Bao Insiders", quote Forbes, menú, careers). Sin evidencia de scroll effects.
- Resto: no documentado (sitio de restaurante bien diseñado, no de efectos).
- Color y composición: no verificado.
- Aplicable a invitaciones (2): estructura clara hero → ubicaciones (tarjetas con teléfono/dirección) → formulario; buen modelo para la "página del evento" en versión sobria.

## Simply Recipes (nominee 2025)

- Sitio editorial de recetas (People Inc.). No investigado. No pude verificar.

---

# Corporate Communications

## 2026

## ComPsych Brand Hub — Konpo

- Premio: Webby Winner · Corporate Communications · 2026
- URL del sitio: https://compsych.konpo.co/
- Fuentes consultadas: Awwwards SOTD 26-ago-2025 + Dev Award (https://www.awwwards.com/sites/compsych-brand-hub) · ficha Webby · DesignRush
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Webflow + Contentful + Figma** (tags Awwwards); tags **Colorful · Horizontal Layout · Infinite Scroll · Gestures/Interaction**. Dev Award Animations 8.0/10.
- Apertura / loader: elemento "Loading" destacado (hay loader animado).
- Scroll: **layout horizontal con scroll infinito**; elemento "Scroll Interaction".
- Transiciones entre páginas o secciones: elemento "Transition" destacado.
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: "Mouse Interaction" y gestos (tag Gestures) destacados; menú propio.
- WebGL: no documentado.
- Color y composición: brand hub colorido (rediseño de marca de 40 años); theme-color #3ea094 es de Awwwards, no del sitio.
- Sonido: no documentado.
- Móvil: Responsive 7.6.
- Efecto "wow": el recorrido horizontal infinito con gestos.
- Aplicable a invitaciones (4): **menú de personalización / "brand hub" de la boda**: una página horizontal con la paleta, tipografías, monograma y moodboard del evento que los novios comparten con proveedores; scroll horizontal con gestos (arrastre) en móvil.

## KOKUYO — Curiosity is Life (120 aniversario) — mount inc.

- Premio: People's Voice · Corporate Communications · 2026
- URL del sitio: https://www.kokuyo.com/en/special/curiosity-is-life/
- Fuentes consultadas: Awwwards SOTD 14-dic-2025 + Dev Award (https://www.awwwards.com/sites/kokuyo) · Codrops perfil mount inc. 14-oct-2026 (https://tympanus.net/codrops/2026/10/14/mount-inc/) · sitio corporativo kokuyo.com/en en vivo
- Pudo leerse el sitio en vivo: parcial (home corporativo; el especial no apareció en búsqueda)
- Librerías o tecnología detectadas o documentadas: **WebGL + Blender** (tags), ilustraciones planas de Ayumi Takahashi colocadas en espacio 3D; ~500 objetos reubicados/escalados y **animados en Blender con el JSON editado a mano**; el **paso de página se resolvió con superficies de Bézier de 16 puntos de control** tras descartar una simulación física de 100–200 puntos por pesada. Dev Award **Animations 8.8/10**. Sitio corporativo en Drupal 11 con **toggle "Site animations ON/OFF"** y videos en loop en el hero.
- Apertura / loader: elemento "Loading" destacado; metáfora de **libro pop-up**.
- Scroll: el libro se "hojea" ("Turn the Page"); pasado-presente-futuro como capítulos; elemento "Space".
- Transiciones entre páginas o secciones: **giro de página 3D** (Bézier) entre escenas; elemento "Transitions".
- Tipografía en movimiento: no documentado.
- Hover, cursor y toque: "touch-playable": se puede jugar con el dedo.
- WebGL / 3D / shaders / partículas: sí; ilustración 2D en escena 3D (estilo pop-up de papel).
- Color y composición: colorido, ilustración plana sobre papel; fullscreen.
- Sonido: no documentado.
- Móvil: elemento "Mobile" destacado; Responsive 7.8.
- Efecto "wow": el libro pop-up que se abre y despliega escenas de papel en 3D.
- Aplicable a invitaciones (5): **la invitación como libro pop-up**: cada "página" es una sección (portada, historia, ceremonia, fiesta, RSVP) con ilustraciones planas en capas 3D que se levantan al pasar la hoja; el giro de página con superficie de Bézier es un patrón replicable (en Three.js o incluso con CSS 3D si es más sencillo). Ideal para XV años y bodas con ilustración.

## Nominados/honorees 2026 breves

- **Jemini** (change design consultancy) · **Page** (Happy Cog) · **The House of Body Autonomy – XQ Piercing Jewelry** (Götterfunken) · honorees PepsiCo Rebrand (Huge), Salesforce Agentforce 360 (Noomo Agency: estudio conocido por WebGL/3D), SoftBank Vision Fund (Orchestra), Carnival, Fincantieri, IN FOCUS. No investigados en vivo por tiempo; no pude verificar técnicas.

## 2025

## e.l.f. Beauty Corporate Website — Kettle

- Premio: Webby Winner + People's Voice · Corporate Communications · 2025
- URL del sitio: https://elfbeauty.com/
- Fuentes consultadas: sitio en vivo · ficha Webby
- Pudo leerse el sitio en vivo: sí
- Librerías o tecnología detectadas o documentadas: **Next.js** (`/_next/image`) + **Storyblok** (assets a-us.storyblok.com). Toggle **"Animation On"** (motion opcional). Videos: `star_loop_video.mp4` (loop de estrella) y `glitch_intro_1376x978.mp4` (intro con glitch). GIFs animados junto a líneas del hero. Texto "Loading…".
- Apertura / loader: hero "Creating a different kind of beauty company." con tres líneas ("We disrupt norms / Shape culture / Connect communities") acompañadas de GIFs animados; intro de video con glitch.
- Scroll: secciones con copy muy desenfadado ("Don't give a F#@&. Give an e.l.f.", "Let's get e.l.f.ing real." con caja de texto 0/324 y Submit).
- Transiciones: no verificadas.
- Tipografía en movimiento: titulares gigantes con juegos de palabras; copy como protagonista.
- Hover: tarjetas de marcas con "Explore".
- WebGL: no.
- Color y composición: no verificado en código (marca e.l.f.: blanco/negro con acentos).
- Sonido: no.
- Móvil: Next.js responsivo.
- Efecto "wow": el tono del copy + intro glitch.
- Aplicable a invitaciones (4): **toggle "Animation On/Off"** (accesibilidad y batería); **hero de tres líneas con mini-loops** (GIF/MP4) al lado de cada frase ("Nos conocimos / Nos enamoramos / Nos casamos"); **caja de mensaje con contador de caracteres** para dedicatorias en el RSVP.

## Telefónica — 100 years — Hanzo Studio (nominee en Corporate Communications; **Webby Winner en Events 2025**)

- Premio: Nominee · Corporate Communications · 2025 (y Webby Winner · Events · 2025 según el blog oficial de Telefónica)
- URL del sitio: https://www.telefonica100.com/en
- Fuentes consultadas: Awwwards SOTD 17-jul-2024 (https://awwwards.com/sites/telefonica-100) · blog Telefónica (https://www.telefonica.com/en/communication-room/blog/the-telefonica-centenary-website-wins-a-webby-award/) · Red Dot · European Design Awards (Silver 2025)
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: no nombradas; tags Awwwards **Scrolling · Unusual Navigation · Transitions · Navigation Menu · Data Visualization**; Dev Award Animations 7.8, WPO 8.0.
- Apertura / loader: header destacado ("Telefonica header").
- Scroll: **línea de tiempo interactiva desde 1924** por décadas con archivo digital extenso y decenas de **testimonios audiovisuales ("Telefónica Voices")**.
- Transiciones entre páginas o secciones: sí (tag), navegación "inusual".
- Tipografía: no documentado.
- Hover: galería de archivo ("Telefonica archive").
- WebGL: no documentado; data-viz sí.
- Color y composición: azul Telefónica **#0066FF** sobre blanco/negro.
- Sonido: testimonios en video/audio.
- Móvil: Responsive 7.6.
- Efecto "wow": viajar 100 años por décadas con voces reales.
- Aplicable a invitaciones (5): **"nuestra historia" por décadas/años** con navegación no convencional (rueda de años, scroll por capítulos) y **testimonios en video de familiares/amigos** incrustados en la línea de tiempo; es el modelo exacto para una sección de "voces" en la página del evento.

## The Unmistakably Original Studio — ToyFight (nominee)

- Premio: Nominee · Corporate Communications · 2025
- URL del sitio: https://toyfight.co/
- Fuentes consultadas: case study Codrops "ToyFight 2024" (https://tympanus.net/codrops/2024/06/11/case-study-toyfight-2024/) · Awwwards · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Next.js + GSAP ("the super power behind most of the site animations") + Lenis + React Three Fiber/drei + Spline (modelos 3D) + Prismic**; **AudioContext + Canvas** para visualizador de audio; clamp() multi-etapa para layout fluido.
- Apertura / loader: no documentado.
- Scroll: Lenis; GSAP.
- Transiciones: no documentado.
- Tipografía: no documentado (colores brillantes, texturas "quirky").
- Hover, cursor y toque: **"answer machine"**: consola 3D de mano con **cordón para jalar** que reproduce audios aprobados; **"TOS" (ToyFight OS)**: editor del sitio por comandos de texto tipo terminal; **"techno mode"**.
- WebGL / 3D: sí (R3F + Spline).
- Color y composición: juguetes, colores brillantes.
- Sonido: sí, central (visualizador de audio).
- Móvil: layout fluido con clamp multi-etapa.
- Efecto "wow": jalar el cordón de la consola 3D y escuchar un mensaje.
- Aplicable a invitaciones (5): **mensajes de voz de los novios/familia en un "juguete" 3D** con cordón o botón (R3F + Spline) y visualizador de onda en canvas; **modo fiesta** ("techno mode") que cambia luces y música en la página del evento.

## Ferrara — Inspiring Sweetness (121 Corp) y HUMAN MADE Inc. (IN FOCUS) — nominees 2025

- No investigados en vivo por tiempo. No pude verificar.

---

# Activism

## 2026

## Intrusion Project — Radio Alice (Voices of Alice) — Adoratorio Studio

- Premio: Webby Winner · Activism · 2026
- URL del sitio: https://intrusionproject.com/
- Fuentes consultadas: Awwwards SOTD 19-abr-2024 + Dev Award (https://www.awwwards.com/sites/intrusion-voices-of-alice) · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: no nombradas; tags **Sound-Audio · Audio Reactive · Horizontal Layout · Fullscreen · Gestures/Interaction · Filters and Effects · Experimental**. Dev Award Animations 7.8. (Adoratorio suele trabajar con WebGL/shaders propios; no confirmado aquí.)
- Apertura / loader: fullscreen; proyecto musical colectivo que samplea los últimos 23 minutos de Radio Alice antes de que la policía la cerrara (1977).
- Scroll: **"History Navigation"** por scroll; layout horizontal.
- Transiciones: no documentado.
- Tipografía en movimiento: no documentado (uso de Acid Grotesk según búsqueda de inspiración Awwwards; no confirmado).
- Hover, cursor y toque: gestos; **seis "Audio Reactive Visual"**: visuales que reaccionan al audio de cada pista; "Tracklist" como menú.
- WebGL / 3D / shaders / partículas: filtros y efectos (probable shader; no confirmado).
- Color y composición: **#DC0000 rojo + #FFFFFF**, minimalista y radical.
- Sonido: sí, es el corazón del sitio.
- Móvil: Responsive 7.2.
- Efecto "wow": visuales que laten con la música.
- Aplicable a invitaciones (5): **visual audio-reactivo** (AnalyserNode de Web Audio → partículas/ondas) sobre la canción de la pareja en la apertura o en la página del evento; **tracklist como menú** = playlist de la fiesta; paleta de un solo color fuerte + blanco.

## Plan C — Plan C (People's Voice 2026) · Bright Matter · Southern Poverty Law Center (Wide Eye) · The Alabama Solution (Tubik & Zealous)

- No investigados en vivo. Plan C es un sitio informativo de salud reproductiva; SPLC y Alabama Solution son sitios editoriales/documentales. No pude verificar técnicas.

## 2025

## BIG PLASTIC. BIG OIL. BIG EMISSIONS. — Jory&Co (Webby Winner 2025) · TransLash Media — Briteweb (People's Voice 2025)

- Fuentes: ficha de categoría Webby; búsqueda sin case study localizable para el sitio (solo el informe de Greenpeace relacionado).
- Pudo leerse en vivo: no. No pude verificar técnicas. (Jory&Co también hizo Cavex, nominado en CSR 2025: estudio de data-storytelling.)
- Aplicable a invitaciones (1–2).

---

# Business

## 2026

## Antigravity — DEPT® (para Google)

- Premio: Webby Winner + People's Voice · Business · 2026
- URL del sitio: https://antigravity.google
- Fuentes consultadas: ficha de categoría Webby · descripción en SaaSFrame (https://www.saasframe.io/examples/antigravity-landing-page) · DEPT (Network of the Year)
- Pudo leerse el sitio en vivo: no (dominio no apareció en búsqueda; solo descripción de terceros)
- Librerías o tecnología detectadas o documentadas: no pude verificar.
- Apertura / loader: hero "Experience liftoff with the next-gen agent platform" sobre una **esfera de puntos de colores a la deriva** (único elemento 3D-like descrito), botones "Open web app" y "Download".
- Scroll: escenario de video negro full-width con **arco azul brillante**; cuatro superficies (App, CLI, IDE, SDK) con tiles redondeados; carrusel de video; rail horizontal de blogs; footer con wordmark gigante.
- Transiciones / Tipografía / Hover: no documentados.
- Color y composición: negro + acentos azules + puntos de colores.
- Sonido: no.
- Efecto "wow": la esfera de partículas del hero.
- Aplicable a invitaciones (3): **esfera de partículas** (puntos de colores = confeti) como fondo del hero, barata en Three.js/OGL o incluso canvas 2D.

## Nominados 2026: Chaleit (Humaan) · Kyu (Upstatement) · Wisk Aero · Apple Ads

- **Chaleit**: headless Payload CMS + React/Next.js; rebranding; sin detalles de motion en el case study (https://www.humaan.com/work/chaleit). No pude verificar efectos.
- Resto: no investigados.

## 2025

## Behind the Scenes: Docusign Rebrand — BASIC/DEPT® (con MetaLab)

- Premio: Webby Winner + People's Voice · Business · 2025
- URL del sitio: https://brand.docusign.com/
- Fuentes consultadas: Awwwards SOTD 3-may-2024 + Dev Award (https://www.awwwards.com/sites/docusign-brand) · case study BASIC (https://basicagency.com/case-studies/docusign) · Webflow Awards
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Lottie** ("harnessed the power of motion and Lottie animations"), componentes **React** estáticos (según BASIC) y Webflow (según Webflow Awards/Customers; probablemente el sitio principal de Docusign); creadores acreditados: Niccolò Miranda e Ilja van Eck (reconocidos creative developers GSAP/WebGL). Dev Award **Animations 8.4**.
- Apertura / loader: elemento **"Intro"** (loading) destacado; concepto de **tour de museo** por la nueva identidad.
- Scroll: **one-page scroll** "siempre hacia adelante", dos elementos "Scroll Animation" destacados; secciones: tipografía, motion, sonido, elementos gráficos, logo.
- Transiciones: menú fullscreen; navegación inusual (tag).
- Tipografía en movimiento: la tipografía es un capítulo del tour.
- Hover: no documentado.
- WebGL: no documentado.
- Color y composición: **#26065D (morado profundo) + #4C00FF (violeta eléctrico)**; formas geométricas básicas ("the shape of agreement").
- Sonido: sí, **audio cues** al firmar/enviar + sección de música "Emotion through anthemy".
- Móvil: Responsive 7.4.
- Efecto "wow": el tour tipo museo con sonido de firma.
- Aplicable a invitaciones (5): **"tour" de una sola página con intro** y capítulos (tipografía/colores/música del evento) para el **menú de personalización** o para una página "cómo hicimos la boda"; **audio cues** en el RSVP (sonido de sello/firma al confirmar); paleta morado profundo + violeta eléctrico para XV.

## Nominados 2025: Changer (Josephmark) · Good Things Vending (Secco Studio) · NOBL · Ferrara

- No investigados en vivo. No pude verificar.

---

# Charitable Organizations/Non-Profit

## 2026

## Through Sliding Doors — Distil Immersive (para Rosie's Place)

- Premio: Webby Winner · Charitable Organizations/Non-Profit · 2026
- URL del sitio: https://through-sliding-doors.rosiesplace.org.au/
- Fuentes consultadas: Awwwards Honorable Mention 26-feb-2026 (https://www.awwwards.com/sites/through-sliding-doors) · ficha Webby · Coroflot (ilustración)
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **WebGL + Three.js + GLSL** (tags Awwwards); tags Animation · Colorful · Illustration · Storytelling · Filters and Effects.
- Apertura / loader: no documentado.
- Scroll: **"A vibrant WebGL comic"**: cómic ilustrado por scroll sobre presión social, ciberbullying y daño sexual en jóvenes.
- Transiciones: no documentado (capítulos de cómic).
- Tipografía: no documentado.
- Hover: no documentado.
- WebGL / shaders: sí, filtros/efectos con shaders sobre ilustración plana.
- Color y composición: colorido, ilustración vibrante.
- Sonido: no documentado.
- Móvil: no documentado.
- Efecto "wow": un cómic que "respira" con efectos de shader.
- Aplicable a invitaciones (4): **historia de la pareja como cómic ilustrado por scroll** con efectos de shader ligeros (grano, desplazamiento, luz) sobre viñetas planas; muy apto para XV años ilustrados.

## Maui Food Bank (Technology Aloha, People's Voice 2026) · James Beard Foundation (Siberia) · Play to thrive (Cossette) · World Map of Soil Heroes

- No investigados en vivo. No pude verificar.

## 2025

## Obama Foundation — Accenture Song / Work & Co

- Premio: Webby Winner + People's Voice · Charitable Organizations/Non-Profit · 2025
- URL del sitio: https://obama.org/
- Fuentes consultadas: Work & Co (https://work.co/news/obama-foundation-built-in/) · ficha Webby · Fast Company (rebrand)
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Svelte + Tailwind** (UI library existente) + **Contentful**; sistema de componentes prototipado en Figma. Sin datos de motion.
- Resto: no pude verificar.
- Aplicable a invitaciones (2): referencia de sistema de componentes Svelte/Tailwind (no de efectos).

## Nominados 2025: Childhelp (Smith Design) · Farm Africa (The Web Kitchen) · Kiva · Paul & Daisy Soros Fellowships (Modern Tribe)

- No investigados. No pude verificar.

---

# Charitable & Non-Profit: National & Global Organizations

- No pude localizar la página de esta categoría (no apareció en búsquedas, y las URLs no se pueden componer desde este entorno). **Roster 2025/2026 pendiente de verificar.**

---

# Community

## 2026

## The Lot Radio — Decimal

- Premio: Webby Winner + People's Voice · Community · 2026
- URL del sitio: https://www.thelotradio.com/
- Fuentes consultadas: sitio en vivo (/about) · Electronic Groove · Substack de The Lot Radio · ficha Webby · Awwwards inspiration (desktop, schedule)
- Pudo leerse el sitio en vivo: sí (subpágina)
- Librerías o tecnología detectadas o documentadas: **Next.js en Vercel** (`/_next/static/immutable/`, `dpl=`), **reproductor persistente** en el header (Previous / Pause / Next / Mute), "Loading account" (cuentas de usuario), theme-color **#000000**.
- Apertura / loader: header con player siempre visible; radio 24/7 desde un contenedor marítimo en Greenpoint.
- Scroll: página About con **grid de ~40 stickers** (imágenes), secciones "HOW TO TUNE IN?", "HOW TO SUPPORT?".
- Transiciones: no documentado (SPA Next).
- Tipografía: mayúsculas; estética de pegatinas/flyer.
- Hover: no documentado.
- Funciones: **tracklists con marca de tiempo**, páginas de archivo por residente, **agregar shows en vivo a playlists** poco después de emitirse, chat room con fechas de artistas.
- WebGL: no.
- Color y composición: negro + stickers de colores.
- Sonido: sí, stream continuo (también apps iOS/Apple TV, Apple Music, Sonos).
- Móvil: Next responsivo.
- Efecto "wow": el player que nunca se interrumpe mientras navegas.
- Aplicable a invitaciones (5): **reproductor persistente** (la canción de la pareja sigue sonando al cambiar de sección/página de la invitación; Next.js layout + estado global); **pared de stickers** como sección de "firmas"/mensajes de invitados en el álbum compartido.

## Nominados/honorees 2026: 2025 Metro Rewind (WMATA) · American Craft Council (KNOCK) · Creative Capital (Madeo) · Jadey (Mostly Sunny) · NY Robotics (Milkshake Studio)

- No investigados en vivo. "2025 Metro Rewind" es un "wrapped" anual (patrón de resumen compartible, útil para un "recap" de la boda). No pude verificar técnicas.

## 2025

## Brooklyn.org — Teal Media (Webby Winner) · NYU Casa Italiana — Takt (People's Voice)

- Fuentes: ficha de categoría Webby · Crafted with Code de Brooklyn.org (listado en búsqueda, no abierto por tiempo) · WP Engine (WordPress).
- Pudo leerse en vivo: no. Brooklyn.org es WordPress en WP Engine (fundación comunitaria). No pude verificar efectos.
- Aplicable a invitaciones (1–2).

---

# Corporate Social Responsibility

## 2026

## Aquent / All in on Earth — Aquent (Webby Winner) · Taste Good. Feel Good. — Farms of the Future AR — Gravity Road (People's Voice)

- Fuentes: ficha de categoría Webby; búsquedas sin case study localizable para "All in on Earth" (solo páginas corporativas de Aquent Climate Action).
- Pudo leerse en vivo: no. **Farms of the Future AR** es una experiencia **AR web** (WebAR), relevante como patrón: ver la granja/producto en tu mesa con la cámara. No pude verificar técnicas.
- Aplicable a invitaciones (3): WebAR (8th Wall / model-viewer) para "ver el pastel/la mesa/el vestido" en tu sala desde la invitación.

## Nominados 2026: Possible Finance Credit Corner (SISU) · VRBO More Access (Code and Theory) · Vimeo Short Film Program (SBS Comms)

- No investigados.

## 2025

## Doodle for Google — Google (Webby Winner) · Animal Alerts — Serviceplan (People's Voice)

- Fuentes: ficha de categoría Webby. No investigados en vivo por tiempo. Doodle for Google: concurso con galería de doodles (patrón de **galería de dibujos enviados por usuarios**, útil para un "muro de deseos" dibujados). Animal Alerts: campaña de Serviceplan. No pude verificar técnicas.

## Nominados 2025: Cavex (Jory&Co) · Elephant XD Academy · Mozilla Builders (Upstatement)

- No investigados.

---

# Cultural Blog/Website

## 2026

## National Gallery of Art — Stories — National Gallery of Art

- Premio: Webby Winner + People's Voice · Cultural Blog/Website · 2026
- URL del sitio: https://www.nga.gov/stories
- Fuentes consultadas: nota de prensa NGA (https://www.nga.gov/press/webby-award-wins) · case study Bluecadet · sitio en vivo (subpágina de prensa, Drupal 11)
- Pudo leerse el sitio en vivo: parcial
- Librerías: **Drupal 11**; "dynamic interactive articles" (Bluecadet); contenido escrito + video; serie web "West to East".
- Resto: no verificado (artículos editoriales con imágenes IIIF).
- Aplicable a invitaciones (2): plantilla de artículo "story" con imagen protagonista para la sección blog/"nuestra historia".

## Nominados 2026: Byline · Shinpaku (Shhh inc.) · The Obscura Society (New Canvas) · Traces of China (CGTN Europe)

- No investigados en vivo. Shinpaku (estudio japonés Shhh) y The Obscura Society suelen ser muy visuales, pero no pude verificar.

## 2025

## Peace Post — Selman

- Premio: Webby Winner + People's Voice · Cultural Blog/Website · 2025 (y nominee en Activism)
- URL del sitio: https://peace-post.com/
- Fuentes consultadas: sitio en vivo (/about) · ficha Webby
- Pudo leerse el sitio en vivo: sí (subpágina)
- Librerías o tecnología detectadas o documentadas: **Next.js** (`/_next/image`, `/_next/static/media`), **Vimeo** en loop mudo (`autoplay=1&loop=1&muted=1`), carruseles "1/3, 2/3, 3/3", estado "Loading…", theme-color #ffffff.
- Apertura / loader: "Loading…" → portada: "Portraits of peace from every country around the world" — **198 retratos (uno por país) como estampillas digitales** por más de 100 artistas.
- Scroll: colección tipo archivo; páginas por estampilla ("Stamp Artwork").
- Transiciones: no documentado.
- Tipografía: editorial sobre blanco.
- Hover: no documentado.
- WebGL: no.
- Color y composición: fondo blanco, color en las estampillas; concepto "flipped the postage stamp".
- Sonido: no.
- Móvil: Next responsivo.
- Efecto "wow": la pared de 198 estampillas.
- Aplicable a invitaciones (4): **álbum/mensajes como estampillas**: cada invitado o cada momento es una estampilla con dentado, matasellos y "país"; pared de estampillas filtrable; video en loop mudo como fondo editorial.

## Nominados 2025: i-D (Antinomy Studio / 27b) · Sons & Daughters (So so much) · Banana Craze

- **i-D**: rediseño por 27b (hermana de Antinomy) + Bedford Media; archivo de 56k artículos migrado a **WordPress**, 6 idiomas; "visually driven". Sin datos de motion (Codrops 2026). No pude verificar efectos.
- Resto: no investigados.

---

# Diversity, Equity, Inclusion & Belonging

## 2026

## Glisten.org — Madeo (Webby Winner) · Finding Freedom — Museum of the American Revolution (People's Voice)

- Fuentes: ficha de categoría Webby. No investigados en vivo por tiempo. Madeo (NYC) hace sitios editoriales accesibles; Finding Freedom es una narrativa interactiva de museo. No pude verificar técnicas.

## Nominados 2026: Britain's Ethnicity Bill (Worth Your While) · Carl's Collections (Jollywise/PBS Kids) · TransLash Media (Briteweb)

- No investigados.

## 2025

## Elders Project — Huncwot (para INCITE, Columbia)

- Premio: Webby Winner · DEI · 2025
- URL del sitio: https://eldersproject.incite.columbia.edu/
- Fuentes consultadas: Awwwards Honorable Mention 28-may-2024 (https://www.awwwards.com/sites/elders-project) · D&AD (Elders Project v2) · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: no nombradas; tags **Animation · Colorful · Typography · Illustration · Sound-Audio · Storytelling**.
- Apertura / loader: no documentado.
- Scroll: archivo de historias orales de **más de 250 "elders"** (activistas, narradores, constructores de comunidad) con **transcripciones** sincronizadas (elemento "Transcript").
- Transiciones: menú destacado.
- Tipografía en movimiento: tipografía protagonista (tag) sobre ilustración.
- Hover: no documentado.
- WebGL: no.
- Color y composición: **#F8F7F7 + #1B1B1B** con acentos de color/ilustración.
- Sonido: sí, audio de entrevistas con transcripción.
- Móvil: vista móvil destacada.
- Efecto "wow": escuchar voces mayores con el texto iluminándose.
- Aplicable a invitaciones (4): **"voces" de abuelos/padrinos**: audio con transcripción que se resalta palabra por palabra (karaoke-style) en la página del evento; tipografía grande sobre fondo casi blanco.

## Pink Chip — AKQA Amsterdam (People's Voice 2025)

- URL: https://pinkchip.org/ · Fuentes: case study AKQA (https://akqa.com/work/degiro/pink-chip), D&AD, Cannes.
- Plataforma financiera (índice de empresas lideradas por mujeres) "pulida y accionable"; sin datos de motion. No pude verificar efectos. Aplicable (1).

## Nominados 2025: Ahadi Foundation (FCINQ) · KOFI'S FIRE (Blue Telescope) · Roger West

- FCINQ (París) es estudio de WebGL; Ahadi Foundation probablemente visual, pero no verificado. No investigados.

---

# Education

## 2026

## Little Language Lessons — Google (Labs)

- Premio: Webby Winner · Education · 2026
- URL del sitio: https://labs.google/lll
- Fuentes consultadas: Google Developers Blog "How it's made" (https://developers.googleblog.com/en/how-its-made-little-language-lessons-to-personalize-learning) · blog.google · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Gemini API** (JSON estructurado), **Cloud Text-to-Speech**, **Cloud Translation**, cámara del dispositivo (Word Cam). Framework front no documentado.
- Apertura / Scroll / Transiciones: no documentado (app de experimentos).
- Hover, cursor y toque: **Slang Hang** revela la conversación **un mensaje a la vez** con términos explicados; **Word Cam** toma foto, detecta objetos (bounding boxes) y los etiqueta en el idioma meta; **Tiny Lesson** genera vocabulario para una situación.
- WebGL: no.
- Color y composición: no verificado.
- Sonido: sí, TTS de pronunciación.
- Móvil: sí (cámara).
- Efecto "wow": apuntar la cámara y ver las palabras en otro idioma.
- Aplicable a invitaciones (3): patrón de **revelar un mensaje a la vez** (chat de los novios contando su historia, tipo conversación); **TTS** para leer la invitación en voz alta en el idioma del invitado (bodas bilingües).

## 25 Years of Wikipedia — Wikimedia Foundation (People's Voice 2026)

- No investigado en vivo. Sitio aniversario con línea de tiempo. No pude verificar.

## Nominados 2026: Car-making Meister (HAKUHODO i-studio) · MicrobeXplorer (Granyon) · Stanford Engineering Centennial

- HAKUHODO i-studio y Granyon hacen piezas muy visuales (WebGL); no verificadas. No investigados.

## 2025

## Writing Examples — Perell Media (Webby Winner) · Sesame Grief Project — HELLO MONDAY/DEPT® (People's Voice)

- Fuentes: ficha de categoría Webby; sesameworkshop.org/topics/grief (recursos). No pude verificar técnicas. Writing Examples es un sitio editorial de análisis de escritura (tipografía y lectura, no efectos). Sesame Grief Project: recurso para niños con ilustraciones de Sesame Street (Hello Monday suele usar animación suave y accesible).
- Aplicable a invitaciones (2).

## Nominados 2025: Google for Education (Huge) · Magic Tale (Boldium) · Short courses NHM

- No investigados.

---

# Employment

## 2026

## Everything Starts With A Conversation — Manychat Careers — Manychat

- Premio: Webby Winner · Employment · 2026
- URL del sitio: https://careers.manychat.com
- Fuentes consultadas: sitio en vivo · ficha Webby
- Pudo leerse el sitio en vivo: sí
- Librerías o tecnología detectadas o documentadas: imágenes vía **Cloudflare image resizing** (`cdn-cgi/image/`), videos `hero/video_v2.mp4` y `mission/career-flow.mp4`, pictogramas SVG. Sin librerías de animación visibles.
- Apertura / loader: hero "Everything starts with a conversation" + botón "Join us" + **11 fotos de equipo** + video.
- Scroll: bloques de valores (foto + cita), "Us, by the numbers" (2M+, 170+, 400+), oficinas (NY, Barcelona, Austin, São Paulo, Ámsterdam, Ereván), "Mingle with us".
- Transiciones / Tipografía / Hover: no verificados.
- WebGL: no.
- Color y composición: no verificado en código.
- Sonido: no.
- Móvil: responsivo (nav duplicada desktop/móvil).
- Efecto "wow": no es sitio de efectos; gana por tono conversacional y fotos reales.
- Aplicable a invitaciones (3): **hero con mosaico de fotos de invitados/familia + video** y bloques "por qué nos amamos" con foto + cita; contadores "by the numbers" (días juntos, km recorridos, cafés tomados).

## Freelancer (People's Voice 2026 y 2025) · Cyera Career Page (Deutsch&Co) · Sharebite · Skill (Aquent)

- No investigados en vivo. No pude verificar.

## 2025

## ON Recruitment Website — S5 Studios (Webby Winner)

- Fuentes: ficha de categoría Webby. No investigado en vivo por tiempo. No pude verificar.
- Nominados: CodeUA (Linkup ST) · Orano (LNR) · Robert Half — no investigados.

---

# Financial Services & Banking

## 2026

## Cash App Brand Guidelines — Cash App (con Index / "indexstd")

- Premio: Webby Winner + People's Voice · Financial Services & Banking · 2026
- URL del sitio: https://cash.app/brand (según referencias; no verificada en vivo)
- Fuentes consultadas: Creative Bloq 3-mar-2025 (https://www.creativebloq.com/design/branding/cash-apps-new-brand-guidelines-make-style-guides-fun) · Awwwards inspiration "Cash App product section" · standards.site · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: no nombradas. El desarrollador describe **"6 custom, draggable and scrollable navigation systems"** y **"an infinite grid with physics-based interactions"**.
- Apertura / loader: no documentado.
- Scroll: **grid infinito de iconos 2D/3D** que se explora haciendo **zoom in/out**; los iconos "flotan y giran" "como coleccionables de videojuego".
- Transiciones: no documentado.
- Tipografía en movimiento: tipografía **Cash Sans** con libertad de aplicación; motion de marca = "bold confidence + playful levity".
- Hover, cursor y toque: arrastre con física; **easter egg** (icono retro escondido).
- WebGL / 3D: iconos 3D (render o WebGL; no confirmado).
- Color y composición: **Cash App Green** omnipresente.
- Sonido: no documentado.
- Móvil: no documentado.
- Efecto "wow": el grid infinito de iconos con física al que se le hace zoom.
- Aplicable a invitaciones (5): **álbum como grid infinito con zoom y física** (fotos como "coleccionables" que flotan, se arrastran con inercia y se abren al tocar): es exactamente lo que la gente graba con el celular; easter eggs escondidos (una foto secreta de la pareja) para el álbum compartido.

## MetaMask — Antinomy Studio (nominee)

- Premio: Nominee · Financial Services & Banking · 2026
- URL del sitio: https://metamask.io/
- Fuentes consultadas: Awwwards SOTD 13-ago-2025 + Dev Award 8.14 (https://www.awwwards.com/sites/metamask) · ficha Webby
- Pudo leerse el sitio en vivo: no
- Librerías o tecnología detectadas o documentadas: **Next.js + WebGL + Blender** (tags); tags Animation · Colorful · Scrolling · Typography · 3D · Gestures. Dev Award **Animations 8.6**.
- Apertura / loader: no documentado.
- Scroll: homepage scroll-driven (elemento "Homepage – Scroll").
- Transiciones: no documentado.
- Tipografía en movimiento: tipografía protagonista (tag).
- Hover, cursor y toque: **mascota zorro 3D que reacciona al mouse**; **bento box con hover states**; **parallax 3D por movimiento del mouse**.
- WebGL / 3D: sí (zorro 3D con Blender → WebGL).
- Color y composición: **#E9C1FF (lila) + #3D065F (morado profundo)**.
- Sonido: no documentado.
- Móvil: Responsive 8.2.
- Efecto "wow": el zorro que te sigue con la mirada.
- Aplicable a invitaciones (5): **mascota/objeto 3D que sigue el cursor o el giroscopio** (el anillo, un corazón, la tiara de XV, el perrito de la pareja) en la apertura; **bento box con hover** para la página del evento (fecha, lugar, dress code, hospedaje, regalos); paleta lila + morado profundo para XV.

## Cleo AI — OddCommon (nominee) · Up — Woolly Mammoth · Keytom — adelt

- **Cleo AI** (https://web.meetcleo.com/): también nominado a Best Navigation/Structure; elemento Awwwards "Homepage entry… built with scroll" (video, sin descripción). OddCommon es un estudio de motion fuerte; no pude verificar técnicas.
- Up y Keytom: no investigados.

## 2025

## Reown — Norgram® (Webby Winner)

- Premio: Webby Winner · Financial Services & Banking · 2025
- URL del sitio: https://reown.com/
- Fuentes consultadas: sitio en vivo (/home) · ficha Webby · Creative Circle DK
- Pudo leerse el sitio en vivo: sí
- Librerías o tecnología detectadas o documentadas: **Next.js** (`/_next/image`) + **Sanity** (`cdn.sanity.io`); video MP4 en hero y WebM en sección WalletConnect; fila de logos repetida (marquee probable, no confirmado).
- Apertura / loader: hero con video + H1 "Infrastructure for blockchain app development".
- Scroll: bloques de soluciones, casos de uso, cifras ("20+", "700+", "70K apps"), artículos.
- Resto: no verificado (sitio B2B limpio; Norgram es estudio danés de identidad).
- Aplicable a invitaciones (2): marquee de logos → marquee de "hashtags"/nombres de invitados; video WebM transparente para elementos decorativos.

## Lighthouse Credit Union — Anchour (People's Voice 2025) · Limited (Boundary) · Pacific Partners (Woolly Mammoth) · HomeFundr

- No investigados. No pude verificar.

---

# Blog/Website (general)

- No pude localizar la página de esta categoría (no apareció en búsquedas; las URLs no se pueden componer desde este entorno). **Roster 2025/2026 pendiente de verificar.** (Sí cubrí Business Blog/Website y Cultural Blog/Website.)

---

# Patrones que se repiten

Conteo sobre los ~40 sitios con evidencia técnica (en vivo o por fuente secundaria citada). Los números son de sitios donde la técnica está documentada, no inferida.

1. **WebGL / Three.js / R3F como capa de "wow" (16 sitios).** Imaginarium (R3F), Tracing Art (esfera de partículas), Mouthful of Dust (escaneos 3D), Schumacher House (WebGI), House of Wonders, Urban Jürgensen (reloj 3D), Through Sliding Doors (Three + GLSL), MetaMask (zorro 3D, Blender), KOKUYO (Blender + WebGL), ToyFight (R3F + Spline), Savor (shaders 2D: SDF + burbuja), Oculi Mundi, Composites.archi, Quadplex 80, Lady Gaga (álbumes 3D), Cash App (iconos 3D). Tendencia clara: **ilustración 2D plana puesta en profundidad 3D** (KOKUYO, Through Sliding Doors) más que fotorrealismo.
2. **Scroll como línea de tiempo / narrativa por capítulos (10).** Tracing Art (1669→1944 + barra de progreso con capítulos), Telefónica 100 (décadas + voces), Olson Kundig (60 años), Nordiska (1873→2025), Savor (diagramas Rive por scroll), House of Wonders (habitaciones), Dropbox×McLaren (velocímetro/pista/meta), Docusign (tour de museo), Through Sliding Doors (cómic), Composites (pluma que cae).
3. **Sonido como parte del diseño (10).** Imaginarium (soundscape + poesía), Mouthful of Dust ("usa audífonos", música en loop), Intrusion (visual audio-reactivo), ToyFight (consola con cordón + visualizador), Docusign (audio cues al firmar), Elders Project (entrevistas con transcripción), The Lot Radio (player persistente), 100 Best Albums (mute global), Lady Gaga (clips de sonido), Telefónica (testimonios). Casi todos lo hacen **opt-in** (botón enter, toggle mute).
4. **Stack moderno headless (10 con Next.js; 10 con CMS headless).** Next.js: Din Tai Fung, e.l.f., Lot Radio, Peace Post, Reown, MetaMask, Oculi Mundi, ARK8, ToyFight, Chaleit. CMS: Sanity (Lady Gaga, Oculi Mundi, Reown, Imaginarium), Storyblok (e.l.f., ARK8), Contentful (ComPsych, Obama), Prismic (ToyFight), Payload (Chaleit). Implicación para Marcus: la plantilla de invitación como **Next.js + CMS headless** es exactamente el estándar de los ganadores.
5. **GSAP + ScrollTrigger (7) y Lenis (4).** Warhol, Nite Riot, Tracing Art, Savor, ToyFight, ARK8 (máscaras), Junction. Lenis en Nite Riot, Tracing Art, Savor, ToyFight. Nadie documenta Locomotive ya.
6. **Preloader / intro ritual (7).** Warhol (letras que estallan), Nite Riot ("la obertura"), Docusign ("Intro"), ComPsych, KOKUYO, Mouthful of Dust (enter + headphones + skip), Imaginarium (tutorial). El loader se usa como **primer acto**, no como espera.
7. **Video como UI (7).** Lady Gaga ("video is the heartbeat", Mux 4K), YODEZEEN (hero loop), KOKUYO (loops en hero y menú), Manychat, Reown, e.l.f. (intro glitch + loop de estrella), Peace Post (Vimeo loop mudo).
8. **Cursor que hace algo (6).** Estela de imágenes (Warhol, Gelato La Boca), cursor que crece/+ (Oculi Mundi), elemento que sigue al cursor y en móvil al giroscopio (Nite Riot 404, Device Orientation API), mascota que mira al cursor (MetaMask), distorsión shader por mouse (Quadplex). En móvil se sustituye por **giroscopio o arrastre**.
9. **Webflow + GSAP como vía "barata" premiada (5).** Warhol, Nite Riot (ambos SOTD y Webby con Webflow), Dropbox×McLaren, ComPsych, Docusign. Demuestra que no hace falta WebGL para ganar.
10. **Scroll horizontal / infinito / grid con física (5).** Nite Riot (casos horizontales + infinito), ComPsych (horizontal infinito con gestos), Urban Jürgensen (infinito vertical y horizontal), Intrusion (horizontal), Cash App (grid infinito con zoom y física).
11. **Gamificación y easter eggs (4).** Parches coleccionables (House of Wonders), icono retro escondido (Cash App), easter eggs en el logo (Nite Riot), TOS terminal y techno mode (ToyFight).
12. **Toggle de motion / respeto a reduced-motion (3).** Olson Kundig ("Reduced Motion Detected → Enable Motion"), KOKUYO ("Site animations ON/OFF"), e.l.f. ("Animation On"). Patrón de accesibilidad que los jurados premian.
13. **Lottie / Rive para motion editorial (3).** Ludeo (Lottie), Docusign (Lottie), Savor (Rive con texto e imágenes dentro, controlado por scroll).
14. **Transiciones de página con Barba.js (2)** (Nite Riot, Junction) y **transiciones por shader en un solo canvas** (Savor: "WebGL Layer System" para no apilar contextos).
15. **Metáforas espaciales**: casa/habitaciones (House of Wonders), sala de museo (Imaginarium), tour de museo (Docusign), libro pop-up (KOKUYO), ciudad/skyline (Moncler), pista de carreras (McLaren), cosmos de mapas (Oculi Mundi). Una invitación necesita **una metáfora**, no muchos efectos.

# Top 10 para invitaciones

| #   | Sitio                                                     | Técnica exacta                                                                                                                                                                                                                      | Pieza de la plataforma donde iría                                                                               |
| --- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | **KOKUYO — Curiosity is Life** (mount inc.)               | Libro pop-up: ilustraciones planas en capas 3D que se levantan al pasar la página; giro de página con superficie de Bézier de 16 puntos (ligera y estable)                                                                          | **Apertura de la invitación**: el sobre/libro se abre y cada página es una sección (XV años y bodas ilustradas) |
| 2   | **Mouthful of Dust** (SLV)                                | Ritual de entrada: pantalla "enter" + "usa audífonos" + intro con skip + música en loop + modo "Cinema" (cámara automática) vs "Manual"                                                                                             | **Apertura** y **página del evento**: recorrido automático para quien no quiere scrollear                       |
| 3   | **Warhol Art** (BL/S)                                     | Nombre que entra letra por letra con SplitText + ciclo de color; estela de imágenes que sigue al cursor/dedo; revelado por caracteres con ScrollTrigger (Webflow + GSAP, sin WebGL)                                                 | **Apertura** (nombres), **álbum** (estela de fotos), **página del evento** (reveals)                            |
| 4   | **Savor** (Resn)                                          | Transición "burbuja" orgánica entre secciones en un solo canvas WebGL (TWGL) sincronizada con Lenis; logo que "cuaja" con SDF en shader; Rive para diagramas por scroll                                                             | **Transiciones entre secciones** (champaña/miel/cera), **monograma animado** de apertura                        |
| 5   | **Tracing Art** (Getty & Resn)                            | Timeline por años con GSAP ScrollTrigger + Lenis, barra de progreso vertical con capítulos; esfera 3D de cientos de fotos con spritesheets                                                                                          | **"Nuestra historia"** en la página del evento; **portada del álbum** (esfera de fotos)                         |
| 6   | **Nite Riot** (BL/S)                                      | Barba.js + GSAP para transiciones y scroll infinito entre páginas; mix-blend-mode difference en logo/tipografía; Device Orientation API para que un elemento se mueva con el teléfono; easings propios (`cubic-bezier(0.75,0,0,1)`) | **Flujo invitación → evento → álbum** sin cortes; **monograma** sobre fotos; **móvil**                          |
| 7   | **Cash App Brand Guidelines** (Index)                     | Grid infinito de "coleccionables" con física, arrastre y zoom; easter egg escondido                                                                                                                                                 | **Álbum compartido**: fotos como coleccionables flotantes; foto secreta como easter egg                         |
| 8   | **MetaMask** (Antinomy)                                   | Mascota 3D (Blender → WebGL en Next.js) que sigue al mouse; parallax 3D por mouse; bento box con hover                                                                                                                              | **Apertura** (anillo/tiara/mascota que mira al invitado), **página del evento** (bento de datos)                |
| 9   | **Telefónica 100** (Hanzo) + **Elders Project** (Huncwot) | Línea de tiempo por décadas con testimonios en video; audio con transcripción resaltada                                                                                                                                             | **Sección "voces"** de familia/padrinos en la página del evento                                                 |
| 10  | **Docusign Brand** (BASIC/DEPT) + **ToyFight**            | Tour de una página con intro y audio cues al "firmar"; juguete 3D con cordón que reproduce un mensaje de voz (R3F + Spline + AudioContext)                                                                                          | **RSVP** (sonido de sello al confirmar) y **mensaje de voz de los anfitriones**                                 |

Menciones extra que valen la pena: **Audemars Piguet House of Wonders** (parches coleccionables por completar acciones = insignias del invitado), **Oculi Mundi** (fotos que vuelan hacia la cámara al scrollear + doble modo experiencia/info), **Lady Gaga** (sistema de "eras" = temas; mood lighting sobre merch), **e.l.f. / Olson Kundig / KOKUYO** (toggle de animación), **The Lot Radio** (player persistente entre páginas), **Peace Post** (mensajes como estampillas), **Dropbox×McLaren** (velocímetro de progreso de scroll), **Through Sliding Doors** (historia como cómic WebGL).

# Paletas y tipografía vistas

**Paletas documentadas (hex de Awwwards o del HTML):**

- Marfil/hueso + negro (la combinación más repetida en lujo): Nite Riot **#FCFAF5 / #000000**; Urban Jürgensen **#f8f5f0 / #040810**; YODEZEEN **#F2F0F0 / #2D2A2A**; Elders Project **#F8F7F7 / #1B1B1B**; Nordiska Museet **#faf5eb** (papel cálido).
- Azul noche + blanco: Audemars Piguet **#152A43 / #FFFFFF**.
- Morados: Docusign **#26065D / #4C00FF**; MetaMask **#E9C1FF / #3D065F** (lila + morado profundo, ideal XV).
- Un color fuerte + blanco: Intrusion **#DC0000 / #FFFFFF**; Telefónica **#0066FF**; Composites **#F18010** (naranja).
- Negro total con color en contenido: The Lot Radio **#000000** (stickers), Antigravity (negro + azul + puntos de colores), Cash App (Cash App Green sobre negro/blanco).
- Blanco editorial con color en piezas: Peace Post **#ffffff** (estampillas), lululemon (blanco "shocking").
- Pop saturado: Warhol Art (serigrafía multicolor), KOKUYO (ilustración colorida), Through Sliding Doors ("vibrant").

**Tipografía:**

- Grotescas en mayúsculas gigantes para titulares (YODEZEEN, The Lot Radio, Antigravity footer wordmark); **Acid Grotesk** aparece asociado a Intrusion en Awwwards (no confirmado en código).
- Display/pop con letras que cambian de color (Warhol); tipografía "retro con formas angulares de HUD" y texto que aparece con stagger tipo terminal (ARK8).
- Tipografía propia de marca: **Cash Sans** (Cash App); Urban Jürgensen premiado en D&AD por tipografía; MetaMask con tag "Typography".
- **Texto en movimiento recurrente**: SplitText por caracteres (Warhol), "unconventional text loading" (Urban Jürgensen), mix-blend-mode difference (Nite Riot), texto dentro de Rive controlado por scroll (Savor), transcripción sincronizada con audio (Elders Project).
- Recomendación derivada: pareja **serif editorial de alto contraste para nombres + grotesca para datos** no aparece documentada en estos ganadores (dominan las grotescas); si Marcus quiere diferenciarse en bodas puede usar serif para nombres y copiar el _comportamiento_ (SplitText, máscaras, difference) de los ganadores.

---

# Balance final

- **57 fichas con línea "Premio"** (ganadores Webby, People's Voice y nominados destacados de 2025 y 2026), más entradas de roster agrupadas para nominados no investigados.
- Leídos **en vivo: 12 completos + 4 parciales = 16** — YODEZEEN, Tracing Art, Mouthful of Dust, 100 Best Albums, Foundation Theatres, e.l.f., Din Tai Fung, The Lot Radio, Peace Post, Manychat Careers, Reown, Nordiska (subpágina); parciales: Olson Kundig, NGA, KOKUYO corporativo (no el especial), NGA Stories.
- **40 fichas** descansan en fuentes secundarias citadas (Awwwards, Codrops, case studies de agencia, prensa) o quedaron como "no pude verificar". De esas 40, unas **26 tienen evidencia técnica sólida** (Codrops/case study/Awwwards con tags y Dev Award) y ~14 quedan sin técnicas confirmadas.
- Rosters incompletos por no poder componer URLs: **Events** (solo Telefónica 100 — Webby Winner 2025 — y Safe Events), **Blog/Website** y **Charitable & Non-Profit: National & Global**.
