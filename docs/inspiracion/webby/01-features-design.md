# Webby Awards 2025–2026 · Websites and Mobile Sites · Features & Design + Mobile Features & Design

## Fichas técnicas de ganadores (qué hace cada sitio en pantalla)

Investigación para la plataforma de invitaciones digitales cinematográficas. Una ficha por sitio, con el formato de PLANTILLA-FICHA.md. Las categorías prioritarias (Animation, Visual Design Aesthetic/Function, Home Page, UX, UI, Navigation, Technical Achievement y Mobile) llevan fichas más profundas; las demás llevan ficha breve.

Nota de método: WebFetch sólo abre URLs que aparecieron antes en una búsqueda, y muchos sitios ganadores son SPA/WebGL que devuelven casi nada de texto; por eso en cada ficha se indica si el sitio se leyó en vivo o si la información viene de fuentes secundarias (Awwwards, Codrops, case studies, Webby "Crafted with Code", One Page Love, etc.). Cuando no se pudo verificar algo, se dice "no verificado".

---

# CATEGORÍA: Best Use of Animation or Motion Graphics

## Aether 1 — OFF+BRAND.

- Premio: Webby Winner · Best Use of Animation or Motion Graphics · 2026 (también Honoree Best Home Page 2026)
- URL del sitio: https://www.aether1.ai/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-use-of-animation-or-motion-graphics/364444/aether-1) | Codrops case study "Building Aether 1: Sound Without Boundaries" (https://tympanus.net/codrops/2025/08/06/building-aether-1-sound-without-boundaries/) | Awwwards SOTD 14 ago 2025 (https://www.awwwards.com/sites/aether-1)
- Pudo leerse el sitio en vivo: no (la URL no apareció en resultados de búsqueda; la ficha se arma con el case study técnico de la propia agencia en Codrops, que es muy detallado)
- Librerías o tecnología detectadas o documentadas: Three.js (AnimationMixer para animaciones .glb horneadas en Blender), GSAP timelines, Lenis (smooth scroll, con `syncTouch` para móvil y `scrollTo/stop/start` para controlar el loop), lil-gui (panel de debug para diseñadores), Webflow como front-end, GPGPU con Simplex 4D noise para partículas, simulación de fluido como overlay de cursor, Web Audio API (filtro low-pass), Cinema 4D/Blender/Redshift para el pipeline 3D.
- Apertura / loader: no se describe un loader explícito; el sitio abre directo en la escena 3D de los audífonos de vidrio con partículas azules. Awwwards lo etiqueta "Infinite Scroll" y "Storytelling".
- Scroll: scroll infinito en loop. Probaron `infinite: true` de Lenis, lo descartaron y lo hicieron manual conservando el easing de Lenis. Al soltar el scroll, "siete anclas guían sutil y automáticamente la progresión", con 200 keyframes entre anclas (snap suave a puntos de interés). Dos instancias de la escena (A y B) se intercambian en la transición del loop para que no se note el corte. La cámara sigue dos trayectorias circulares con centros y radios distintos más un objeto nulo como target.
- Transiciones entre páginas o secciones: cada escena se renderiza a una escena de post-proceso (cámara ortográfica + plano full-screen) y un fragment shader mezcla las dos; un controlador decide cuál se renderiza y GSAP anima la transición hacia adelante y hacia atrás.
- Tipografía en movimiento: no documentada en el case study (no verificado).
- Hover, cursor y toque: simulación de fluido azul que sigue al cursor, renderizada a sólo 7.5 % de la resolución de pantalla; se usa como máscara para un pase Fresnel sobre los audífonos (el vidrio "se ilumina" donde pasa el cursor). Raycasting contra mallas proxy low-poly invisibles para los puntos de interés.
- WebGL / 3D / shaders / partículas: partículas de flow-field en GPU (estado guardado en dos texturas ping-pong); material de vidrio = MeshStandardMaterial + matcap de vidrio inyectado con `onBeforeCompile` + bordes Fresnel + ligera opacidad; profundidad de campo falsa con `smoothstep` en el shader de partículas usando la posición de vista como proxy de profundidad; bloom reemplazado por un plano billboard con textura de bloom pre-generada; sólo la oclusión ambiental está horneada porque los audífonos giran. Corre a 60 FPS "incluso en iPhone SE (2020)".
- Color y composición: azul marino profundo (#001a35) con acento azul eléctrico (#2274ca) según Awwwards; vidrio brillante, partículas azules, movimiento "calmado".
- Sonido: sí. Una banda de frecuencia de la música de fondo controla el ritmo de las ondas, la fuerza del flujo de partículas y el visualizador del touchpad; al hacer hover y durante transiciones se aplica un filtro low-pass (Web Audio) que da "una sutil sensación de que el tiempo se ralentiza".
- Móvil: 60 FPS en iPhone SE 2020 según la agencia; Lenis `syncTouch` para evitar saltos del DOM; se degradan efectos (DOF falso, bloom como textura).
- Efecto "wow" (lo que la gente grabaría con el celular): el audífono de vidrio flotando en un mar de partículas azules que reaccionan a la música, y el cursor que deja una estela de fluido que ilumina el vidrio por donde pasa.
- Aplicable a invitaciones (1–5) y cómo: 4. Para la **apertura de la invitación**: un objeto hero (anillo, corona de XV, sobre) en vidrio/metal con partículas que reaccionan a la música de los novios, y el "low-pass al hacer hover" para dar sensación de intimidad. Para la **página del evento**: scroll con anclas suaves (snap guiado) entre secciones. La estela de fluido en el cursor es copiable con una sim 2D a baja resolución.

## The Spark — The Digital Panda

- Premio: People's Voice · Best Use of Animation or Motion Graphics · 2026 (también Honoree Best Visual Design – Aesthetic 2026)
- URL del sitio: https://spark.thedigitalpanda.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-use-of-animation-or-motion-graphics/374106/the-spark) | Codrops "The Spark: Engineering an Immersive Story-First Web Experience" (https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) | One Page Love (https://onepagelove.com/the-spark) | UI UX Showcase (https://uiuxshowcase.com/resources/spark-the-digital-panda)
- Pudo leerse el sitio en vivo: no (URL no indexada en resultados; la ficha sale del case study de la propia agencia en Codrops, que es muy completo)
- Librerías o tecnología detectadas o documentadas: cables.gl (runtime WebGL de la escena), Webflow (front), Webflow Interactions + GSAP (movimiento de UI), JavaScript para disparar eventos y JSON para el contenido del guion, Midjourney + Magnific + Topaz Bloom en el pipeline de arte, proyección de imágenes sobre geometría simple (projection mapping) en lugar de mallas densas, pase de "interlace estilo CRT" para suavizar aliasing en movimientos rápidos, clips de video.
- Apertura / loader: no hay loader de intro dedicado; la primera escena se precarga pronto para que el visitante no se vaya ante una pantalla en blanco. Hay loaders cortos ENTRE escenas ("un compromiso que aceptamos para soportar conexiones lentas"). Pide audífonos.
- Scroll: un contenedor de scroll dedicado en el DOM que todas las escenas leen; "cada escena posee su propio tramo del rango de scroll": los beats cortos se comprimen y los largos reciben más recorrido. La UI se revela en "marcadores de progreso específicos". El scroll mueve la cámara, despierta personajes y alimenta un sistema de rastreo que siempre va unos pasos atrás. Sólo una escena está activa a la vez; la siguiente empieza a cargar cuando la actual termina.
- Transiciones entre páginas o secciones: las transiciones se cuentan vía UI: los elementos tiemblan (jitter) cuando el mundo se sacude, los botones pulsan; loaders breves entre capítulos.
- Tipografía en movimiento: el texto aparece "con ritmo de tecleo, como un feed en vivo" (One Page Love lo llama "Unscrambling Text"). La UI tiene dos modos: primero paneles de bordes duros, tipografía de máquina (VT323, mono pixel) y cajas de tracking; cuando la chispa erosiona el control, las esquinas se redondean y "una tipografía más humana reemplaza a la digital".
- Hover, cursor y toque: no documentado (no verificado).
- WebGL / 3D / shaders / partículas: escena 3D en cables.gl con projection mapping de arte generado por IA y repintado a mano (graffiti, señalética redibujada para legibilidad); pase CRT interlace; personajes (panda héroe, robots de vigilancia) animados por scroll.
- Color y composición: mundo ciberpunk "no como skin": niveles bajos cálidos y vividos con plantas entre el concreto; niveles altos "más limpios, fríos y refinados". La ciudad empieza fría y se va calentando conforme avanza la historia (arco de color narrativo).
- Sonido: sí, central. Capas ambientales cambian con la altitud (viento y truenos arriba; tren, tráfico y bips de escáner abajo); el tren hace paneo izquierda-derecha; los pasos escalan con la VELOCIDAD de scroll y se desvanecen cuando el scroll se detiene ("manejado por velocidad de scroll y no sólo por posición").
- Móvil: móviles "gateados" (se bloquea la experiencia completa): "técnicamente funciona, pero pierde parallax y recorta composiciones encuadradas para pantalla ancha"; bug de WebGL en plegables.
- Efecto "wow" (lo que la gente grabaría con el celular): la cámara descendiendo por una ciudad ciberpunk mientras un sistema de vigilancia intenta fijar a la chispa y la interfaz se va "humanizando" (de panel de máquina a tipografía cálida) a medida que avanza el relato.
- Aplicable a invitaciones (1–5) y cómo: 4. La idea de **arco narrativo con cambio de modo visual** (frío → cálido; tipografía dura → tipografía humana) es perfecta para una invitación: "antes de conocerse" en blanco y negro/tipografía neutra, "el sí" en color cálido y serif romántica. También: audio ambiental por capítulo y texto que se teclea como "feed en vivo" para la cuenta regresiva o el programa del día. Precarga de la primera escena + loaders entre capítulos es un patrón honesto para invitaciones pesadas en video.

## LMI: The Vincent van Gogh Experience ("Elimar") — OddCommon

- Premio: Webby Winner · Best Use of Animation or Motion Graphics · 2025 (también Webby Winner y People's Voice en Best Individual Editorial Feature – Ind/Brand/Org 2025, y People's Voice en Best Visual Design – Aesthetic 2025: 4 premios)
- URL del sitio: https://elimar.lmigroupintl.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-use-of-animation-or-motion-graphics/336324/lmi-the-vincent-van-gogh-experience) | Awwwards SOTD 22 abr 2025 (https://www.awwwards.com/sites/elimar)
- Pudo leerse el sitio en vivo: no (la URL no aparece indexada en buscadores; no encontré case study técnico). Ficha parcial.
- Librerías o tecnología detectadas o documentadas: no verificado. Awwwards lo etiqueta "Animation, Scrolling, Transitions, Filters and Effects, Interaction Design" y le da 8.2/10 en Animations/Transitions y 8.4 en WPO (rendimiento), lo que indica animación intensa pero optimizada.
- Apertura / loader: no verificado. El lema del sitio en la ficha Webby es "Lost Art Forever Found Online"; la pieza narra la historia del cuadro "Elimar" atribuido a Van Gogh.
- Scroll: narrativa editorial larga manejada por scroll (etiqueta "Scrolling" en Awwwards). Detalles no verificados.
- Transiciones entre páginas o secciones: etiqueta "Transitions" y "Filters and Effects" en Awwwards (sugiere filtros/efectos de imagen sobre las pinturas); no verificado el mecanismo.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: no verificado.
- WebGL / 3D / shaders / partículas: no verificado.
- Color y composición: color de tema #3ea094 (verde teal), coherente con la paleta de las pinturas de Van Gogh; descripción Awwwards: "la historia de van Gogh es de arte perdido, identidad fracturada, arrepentimiento y redención".
- Sonido: no verificado.
- Móvil: Responsive Design 7.8/10 en Awwwards.
- Efecto "wow" (lo que la gente grabaría con el celular): según las etiquetas, las pinturas tratadas con filtros/efectos mientras se hace scroll por la historia; no pude confirmar la escena concreta.
- Aplicable a invitaciones (1–5) y cómo: 3 (provisional). Modelo de **"historia de pareja" editorial** con scroll, filtros sobre fotos (efecto pintura/óleo) y transiciones entre capítulos. Vale la pena que Marcus lo abra en el navegador para registrar lo que no pude verificar.

## Noomo Labs — Noomo Agency

- Premio: People's Voice · Best Use of Animation or Motion Graphics · 2025 (también Webby Winner · Technical Achievement · 2025)
- URL del sitio: https://labs.noomoagency.com
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-use-of-animation-or-motion-graphics/324856/noomo-labs) | Case study Awwwards "Noomo Labs: a hub for cutting-edge immersive experiences" (https://www.awwwards.com/noomo-labs-a-hub-for-cutting-edge-immersive-experiences.html) | D&AD archive (https://www.dandad.org/work/d-ad-awards-archive/noomo-labs)
- Pudo leerse el sitio en vivo: no (SPA WebGL; ficha a partir del case study escrito por la agencia)
- Librerías o tecnología detectadas o documentadas: Three.js (sin React Three Fiber, "para mantener flexibilidad"), GSAP, Nuxt, Cannon-es (física), Blender (animaciones horneadas de cámara, trayectoria de la medusa y movimiento de palabras; materiales horneados a texturas).
- Apertura / loader: la apertura ES la pieza: una medusa 3D encerrada en una esfera de vidrio ("simboliza el nacimiento de una idea"). No se describe loader aparte.
- Scroll: la esfera se rompe y los fragmentos (física real, posición distinta en cada visita) siguen al usuario por el sitio; la medusa liberada nada por anillos 3D y guía el recorrido de proyectos en un scroll de abajo hacia arriba; la cámara va enganchada a dos Empties de Blender (uno como foco, otro animando la cámara). Scroll reversible sin cortes.
- Transiciones entre páginas o secciones: la medusa y los fragmentos persisten entre páginas (elementos compartidos); la personalización de la medusa persiste en la sesión.
- Tipografía en movimiento: palabras con movimiento horneado en Blender (texto 3D animado por scroll).
- Hover, cursor y toque: juego con bolas 3D que al moverlas revelan el logo de Noomo; customizador de la medusa (color del vidrio, color y opacidad de la textura, reflectividad): "subió el tiempo medio de visita a casi dos minutos".
- WebGL / 3D / shaders / partículas: vidrio con tres variantes de material (se desactivan las que no se ven); esfera que se fragmenta con física; sin post-proceso para rendimiento.
- Color y composición: fondo oscuro con vidrio y medusa luminosa; el equipo dudó entre colores suaves y vivos para la medusa y resolvió con el customizador.
- Sonido: sí: efectos sutiles (aparición de la esfera) + música de fondo calmada.
- Móvil: se reduce fuerte la calidad del vidrio y el número de simulaciones físicas; "casi invisible para el usuario".
- Efecto "wow" (lo que la gente grabaría con el celular): la esfera de vidrio que estalla en fragmentos que te siguen, y poder cambiar el color de la medusa.
- Aplicable a invitaciones (1–5) y cómo: 4. Para la **apertura de la invitación**: un objeto en una esfera/cúpula de vidrio (anillo, zapatilla de XV) que se rompe al tocar y cuyos fragmentos acompañan el scroll. Para el **menú de personalización** de la plataforma: el patrón "customizador que persiste en sesión" (color del vidrio/acento) es exactamente lo que Marcus necesita para que cada pareja elija su paleta. Para **álbum**: bolas/fotos físicas que se arrastran.

### Nominees destacados (Animation, nota breve)

- **Madar — Vide Infra (Nominee 2026)** y **Ribbit — Nyance (Nominee 2026)**: tienen ficha propia en la sección "Nominees destacados con ficha" al final. **Synthetic Theatre — Daniele Buffa (Nominee 2025)**: ficha en Mobile Visual Design – Aesthetic (donde ganó). Sin revisar: **Arina's Story — ISD Group/UNITED24 (Nominee 2026)**, **WHO IS GUILTY — Reboot Digital Studio (Nominee 2025)**, **WaPo: Simone Biles — Kapwa (Nominee 2025)**.

---

# CATEGORÍA: Best Visual Design – Aesthetic

## Igloo Inc — Bureaux (+ Abeto, arte técnico)

- Premio: Webby Winner · Best Visual Design – Aesthetic · 2026 (también Nominee Technical Achievement 2026; Awwwards Site of the Year 2024 y SOTD 23 jul 2024)
- URL del sitio: https://www.igloo.inc/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-visual-design-aesthetic/361001/igloo-inc) | Awwwards case study por Abeto (https://awwwards.com/igloo-inc-case-study.html) | Awwwards site (https://www.awwwards.com/sites/igloo-inc) | Awwwards Annual 2024 Site of the Year (https://www.awwwards.com/annual-awards-2024/site-of-the-year)
- Pudo leerse el sitio en vivo: no (SPA WebGL; ficha a partir del case study de Abeto, muy técnico)
- Librerías o tecnología detectadas o documentadas: Three.js, three-mesh-bvh, Svelte, GSAP, Vite, JavaScript vanilla; Houdini y Blender para 3D y texturas; exportador VDB propio con compresión para datos volumétricos de partículas; herramientas propias para recargar shaders/texturas/modelos en tiempo real; UI renderizada DENTRO de WebGL (texto por SDF).
- Apertura / loader: secuencia de intro "animada en motor con código y shaders propios", en tiempo real (no video pre-renderizado), con "vibra tech" para que la escena exterior (hielo) no choque con la marca.
- Scroll: scroll infinito (etiqueta Awwwards) que recorre bloques de hielo, uno por proyecto, hasta la cámara llegando a las partículas del footer ("el viaje de la cámara hacia las partículas del footer"). Jurado Awwwards: "combina una experiencia 3D inmersiva con una interacción de scroll fácil de navegar".
- Transiciones entre páginas o secciones: transición de escena = aberración cromática + "tech displacement" + efecto de escarcha (frost); la aberración cromática se adoptó después en varios elementos y materiales.
- Tipografía en movimiento: text scramble hecho en el shader cambiando el offset de la textura SDF ("podemos cambiar letras simplemente ajustando el offset de la textura SDF"); glitches con un shader simple "que no afecta el rendimiento".
- Hover, cursor y toque: no documentado en detalle; el jurado destaca "micro-interacciones y efectos".
- WebGL / 3D / shaders / partículas: bloques de hielo generados proceduralmente (algoritmo que "imita el crecimiento de cristales de hielo dentro de un contenedor" partiendo de un cubo o cilindro), cada uno distinto para que no se repitan al hacer scroll; sección de links con simulación de partículas que forman la silueta de cada link externo, "cambian de color según su velocidad y brillan al transformarse en nuevas formas"; música y SFX sincronizados al movimiento de partículas.
- Color y composición: paleta fría gris-azulada (#b6bac5 claro sobre #383e4e), hielo translúcido, escarcha, aberración cromática como firma.
- Sonido: sí, música y efectos de Bureaux sincronizados con las partículas (DaVinci Resolve para audio).
- Móvil: Responsive 8.4/10 en Awwwards; medición continua de rendimiento "para navegación fluida en dispositivos de gama baja"; texturas cargadas y shaders compilados en segundo plano; render en tiempo real = archivos pequeños y "alta resolución en todos los dispositivos".
- Efecto "wow" (lo que la gente grabaría con el celular): el bloque de hielo que cristaliza y la transición con escarcha + aberración cromática; las partículas que se reorganizan en la forma de cada logo con brillo según su velocidad.
- Aplicable a invitaciones (1–5) y cómo: 4. **Apertura**: partículas que se reorganizan para formar los nombres/monograma de los novios (brillo según velocidad) es un "wow" barato en GPU (sprites + atractores). **Transición entre secciones**: "frost + aberración cromática" se puede emular con un plano full-screen y un shader simple. **Menú de personalización**: text scramble para revelar nombres/fecha.

## The Renaissance Edition (Shopify Editions Winter '26) — Shopify (in-house)

- Premio: People's Voice · Best Visual Design – Aesthetic · 2026 + Webby Winner · Best Home Page · 2026 (Awwwards SOTD 9 feb 2026; RGD In-House Award 2026)
- URL del sitio: https://www.shopify.com/editions/winter2026
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-visual-design-aesthetic/372642/the-renaissance-edition) | RGD award write-up (https://rgd.ca/hiring-designers/award-winners/2026-in-house-award-winners/the-renaissance-edition) | Awwwards (https://www.awwwards.com/sites/the-renaissance-edition) | Webby Winner Stories Shopify Editions (edición Winter '24, para el stack base: https://www.webbyawards.com/winner-stories-shopify-editions)
- Pudo leerse el sitio en vivo: no (URL no indexada en resultados; la descripción viene del write-up del premio RGD escrito por Shopify y de Awwwards)
- Librerías o tecnología detectadas o documentadas: Theatre.js (secuenciador de animación que "dio a los diseñadores control directo del movimiento en página"), WebGL + Blender (etiquetas Awwwards), pinturas renderizadas en 3D con base generada por IA y refinadas por artistas (profundidad, luz, animación de personajes), compresión de texturas para 60 fps en móvil. Stack histórico de Editions (Winter '24): Hydrogen (React), View Transitions API, CSS scroll-driven animations, Rive para animaciones UI.
- Apertura / loader: "intro animation" y "hero transition" destacados en Awwwards (con video); no verificado el detalle.
- Scroll: galería scroll-driven donde cada "pintura renacentista" corresponde a una de 150+ actualizaciones; parallax por capas dentro de cada cuadro (el jurado RGD elogia "el uso técnico del parallax").
- Transiciones entre páginas o secciones: "transiciones con borde de pincelada guiaban a los visitantes entre secciones" (máscara tipo brushstroke).
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: easter eggs: "una llave flotante desbloqueaba una capa secreta de graffiti" (hidden layer) y un gorro comprable al precio del año de nacimiento de Da Vinci; etiqueta "Gestures/Interaction".
- WebGL / 3D / shaders / partículas: cuadros 3D con personajes animados; 404 temático.
- Color y composición: paleta bitono marfil (#F7F7EE) y verde-negro oliva (#292919); estética de pintura clásica con elementos de comercio moderno; más de 3.5 M de sesiones, 70 % en móvil.
- Sonido: no mencionado.
- Móvil: 60 fps en móvil con compresión de texturas; 70 % del tráfico fue móvil.
- Efecto "wow" (lo que la gente grabaría con el celular): pinturas renacentistas que cobran vida con parallax y personajes animados, y la transición de pincelada entre secciones.
- Aplicable a invitaciones (1–5) y cómo: 5. Es casi el brief de una invitación de lujo: **página del evento** como galería de "cuadros" (fotos de la pareja tratadas como óleo con parallax por capas), **transición de pincelada** entre capítulos (clip-path/máscara con textura de brocha animada), **easter egg** (una llave o anillo flotante que abre una sección secreta: mensaje privado de los novios). Theatre.js es una excelente herramienta para que Marcus "dirija" las animaciones como en un editor de video.

## Immersive Garden (sitio de la agencia) — Immersive Garden

- Premio: Webby Winner · Best Visual Design – Aesthetic · 2025 (Awwwards SOTD 7 ene 2025; el estudio fue Awwwards Studio of the Year 2024)
- URL del sitio: https://www.immersive-g.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-visual-design-aesthetic/333859/immersive-garden) | Awwwards case study (https://www.awwwards.com/case-study-immersive-gardens-new-website.html) | Awwwards site (https://www.awwwards.com/sites/immersive-garden-website)
- Pudo leerse el sitio en vivo: no (SPA WebGL; ficha a partir del case study de la agencia)
- Librerías o tecnología detectadas o documentadas: three.js, GSAP, Lenis, Vue.js + Nuxt, Strapi/Node (CMS), Vercel; Blender, Houdini y ZBrush para assets; compresión KTX en servidor, channel packing de texturas, gltf-transform con scripts propios de Blender/JS.
- Apertura / loader: no documentado (no verificado).
- Scroll: "Rapid Scroll feature" destacado en Awwwards; números romanos en 3D "corresponden a secciones del menú y funcionan como anclas de navegación"; Lenis para efectos ligados al scroll.
- Transiciones entre páginas o secciones: "Menu Transition" destacada con 2 videos en Awwwards (no verificado el mecanismo); navegación "de un clic".
- Tipografía en movimiento: números romanos en 3D como tipografía-escultura (bajorrelieve).
- Hover, cursor y toque: etiqueta "Gestures/Interaction"; sección "Backstage" oculta con "Easter Eggs & Microinteractions que recompensan la exploración".
- WebGL / 3D / shaders / partículas: estética de **bajorrelieve 3D** ("bas-relief") con realismo alto y GPU/memoria contenidas; objetivo declarado: "alto nivel de realismo minimizando carga de GPU y memoria".
- Color y composición: monocromo negro (#000000) y gris claro (#c2c2c2); "diseño minimalista pero atmosférico", táctil, escultórico.
- Sonido: no verificado.
- Móvil: Responsive 7.2/10 en Awwwards (su punto más bajo); compresión agresiva de texturas.
- Efecto "wow" (lo que la gente grabaría con el celular): el bajorrelieve 3D monocromo que parece piedra tallada y los numerales romanos escultóricos que sirven de menú.
- Aplicable a invitaciones (1–5) y cómo: 4. **Apertura/portada** de una invitación de boda elegante: monograma o iniciales en bajorrelieve 3D (normal map sobre un plano + luz que sigue el cursor/giroscopio) en paleta monocroma. **Navegación de la página del evento**: numerales/íconos 3D como anclas de sección (Ceremonia I, Recepción II, Fiesta III).

(LMI/Elimar – OddCommon, People's Voice 2025 en esta categoría: ver ficha en Animation.)

### Nominees destacados (Aesthetic, nota breve)

- **Phantom.Land — Phantom (Nominee 2026, también Nominee Best Home Page)** y **Kaizen — makemepulse (Nominee 2025)**: ficha propia en la sección "Nominees destacados con ficha" al final. Sin ficha: **Exat Typeface — Studio Size (Nominee 2026)**, **CURB CPH — Baseborn (Nominee 2026)**, **Daylight Computer Store — basement.studio (Nominee 2025; también Nominee Video 2025)**, **iPad Air M2 — Apple (Nominee 2025)**. Daylight (basement.studio) es referencia fuerte de WebGL + scroll y vale la pena verlo.

---

# CATEGORÍA: Best Visual Design – Function

## FOLLOW.ART — Vide Infra

- Premio: Webby Winner · Best Visual Design – Function · 2026 (Awwwards SOTD 29 ene 2026 + Dev Award; CSSDA WOTD; FWA of the Day)
- URL del sitio: https://follow.art/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-visual-design-function/383443/followart) | case study de la agencia (https://videinfra.com/work/follow-art) | Awwwards (https://www.awwwards.com/sites/follow-art)
- Pudo leerse el sitio en vivo: no (no indexada en resultados); la ficha sale del case study de Vide Infra.
- Librerías o tecnología detectadas o documentadas: WebGL (Awwwards), Vue.js en front, PHP/Symfony en back, AWS; videos de fondo en loop silenciados.
- Apertura / loader: la primera pantalla del sitio promocional muestra "un anillo de tarjetas de perfil de curadores y artistas girando a través del wordmark en WebGL" (carrusel 3D circular atravesando el logo).
- Scroll: animaciones de scroll y parallax (etiquetas Awwwards "Parallax", "Scroll animations"); las capturas del producto "se doblan en 3D, como hojas impresas" al avanzar.
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: wordmark con el punto arriba de la línea y letras condensadas estiradas a propósito; regla declarada: "donde el tipo expresivo compitió con la legibilidad, ganó la legibilidad".
- Hover, cursor y toque: "las pinceladas reemplazan los hover estándar" (brush strokes como estado hover); acentos e íconos dibujados como trazos de brocha y marcas de graffiti; posts "Let's collaborate" marcados en caligrafía manuscrita.
- WebGL / 3D / shaders / partículas: anillo de tarjetas 3D del hero; capturas que se curvan en 3D.
- Color y composición: negro (#000000 / #191B1D) con naranja (#F4793A) como acento; etiqueta "Colorful".
- Sonido: no (videos silenciados).
- Móvil: "la versión móvil conserva toda la funcionalidad de escritorio"; hay aviso "Please rotate your device" en algunas vistas.
- Efecto "wow" (lo que la gente grabaría con el celular): el anillo de tarjetas de artistas girando a través del logotipo en la portada, y los hovers que se pintan como pincelada.
- Aplicable a invitaciones (1–5) y cómo: 4. **Álbum compartido**: anillo 3D de fotos de los invitados girando alrededor del monograma (carrusel cilíndrico en WebGL o incluso CSS 3D). **Hover de pincelada** en botones (RSVP, "Ver ubicación") usando un sprite sheet o una máscara SVG animada. **Nexus Card**: la idea de tarjeta digital que se guarda en Apple/Google Wallet es ideal para el pase de invitado/QR de acceso.

## Affinity Studio Website — Canva (in-house; identidad con Design by Twist, tipografía de Ohno, logo con Rob Clarke)

- Premio: People's Voice · Best Visual Design – Function · 2026
- URL del sitio: https://public.canva.site/affinity-case-study (case study enviado) · producto: affinity.studio
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-visual-design-function/373954/affinity-studio-website) | It's Nice That sobre el rebrand (https://www.itsnicethat.com/articles/affinity-rebrand-canva-graphic-design-product-design-project-301025)
- Pudo leerse el sitio en vivo: no (ficha breve, categoría no prioritaria)
- Librerías o tecnología detectadas o documentadas: no verificado (sitio construido por el equipo web de Canva; la pieza enviada está en Canva Sites).
- Apertura / loader: no verificado.
- Scroll: no verificado.
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: identidad con tipografía serif propia "Affinity serif" (adaptación de Swear de Ohno, 6 pesos: "usada ligera y pequeña es súper precisa y premium"); animaciones de marca con texto que glitchea y hace morph ("creative.af" → "swi.af" → ".af") y una forma oscura texturizada que se dibuja como vector hasta convertirse en la "a" minúscula y el wordmark.
- Hover, cursor y toque: no verificado.
- WebGL / 3D / shaders / partículas: no verificado.
- Color y composición: carbón, grafito, masilla (putty) y papel, con un verde lima como "golpe punk"; logo "a" serif "accesible y un poco torcido".
- Sonido: no verificado.
- Móvil: no verificado.
- Efecto "wow" (lo que la gente grabaría con el celular): el morph del logotipo dibujándose como vector hasta la "a" serif.
- Aplicable a invitaciones (1–5) y cómo: 3. La **paleta neutra cálida (papel/masilla/grafito) + un acento inesperado** y una **serif con personalidad** es receta directa para invitaciones de boda modernas; el morph "forma → letra → wordmark" sirve para animar el monograma de los novios en la apertura (SVG path morph con Flubber/GSAP MorphSVG).

## Bézier — Build in Amsterdam

- Premio: Webby Winner · Best Visual Design – Function · 2025 (también Lovie Gold y Silver)
- URL del sitio: https://bezier.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-visual-design-function/324140/bzier) | case study agencia (https://www.buildinamsterdam.com/case/bezier) | Dutch Digital Design (https://www.dutchdigital.design/cases/bezier-by-build-in-amsterdam)
- Pudo leerse el sitio en vivo: no (ficha de fuentes secundarias)
- Librerías o tecnología detectadas o documentadas: Next.js (app router), TypeScript, Storyblok CMS, Opentype.js (type tester), Stripe, Storybook, Sentry, Jest; backoffice propio.
- Apertura / loader: no verificado. Hay un "brand film moody" de Services Generaux que termina con el reveal del tagline.
- Scroll: no verificado.
- Transiciones entre páginas o secciones: modo claro/oscuro con "transiciones de color sin cortes".
- Tipografía en movimiento: núcleo del sitio: "interacciones divertidas y suaves que destacan las características variables de las fuentes" (ejes de fuentes variables animados); type tester en tiempo real; posters editables desde el CMS que muestran tamaño y peso. Reseña DDD: "la página del tester funciona y anima con mucha suavidad".
- Hover, cursor y toque: no verificado en detalle.
- WebGL / 3D / shaders / partículas: mockups "en dispositivos y posters futuristas" (imágenes, no se documenta 3D en tiempo real).
- Color y composición: lenguaje "tipo computadora" en navegación, botones y tags; grises y modo oscuro en el tester; plataforma "corporativa futurista".
- Sonido: no verificado.
- Móvil: type tester "completamente funcional en móvil".
- Efecto "wow" (lo que la gente grabaría con el celular): jugar con los ejes de una fuente variable y ver el texto respirar.
- Aplicable a invitaciones (1–5) y cómo: 4. **Menú de personalización**: un "type tester" para que la pareja pruebe su nombre en distintas tipografías y pesos en vivo (fuentes variables + Opentype.js). **Apertura**: animar el eje de peso/anchura de una fuente variable (de hairline a bold) al revelar los nombres es un efecto elegante, barato y 100 % CSS/JS.

## iMac — Apple

- Premio: People's Voice · Best Visual Design – Function · 2025
- URL del sitio: https://www.apple.com/imac/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-visual-design-function/332645/imac) | sitio en vivo, edición regional (https://www.apple.com/md/imac/)
- Pudo leerse el sitio en vivo: parcial (HTML estático leído; el JS de Apple no se ejecuta, así que el scroll no se observó directamente)
- Librerías o tecnología detectadas o documentadas: stack propio de Apple (no expone librerías públicas). En el HTML se ven imágenes con sufijos "startframe"/"endframe" (p. ej. highlights_design_startframe…jpg), el patrón clásico de Apple de secuencias de cuadros controladas por scroll con póster inicial y final; enlace .usdz "View in your space" (AR Quick Look).
- Apertura / loader: hero con una sola palabra gigante "Brilliant." sobre los siete iMac de colores; sin loader.
- Scroll: secciones largas ("Get the highlights", "Take a closer look", "Performance – If looks could thrill", "Display – A real pupil-pleaser", "Camera. Mics. Speakers.", "Apple Intelligence – A breath of fresh AI"...) cada una con animaciones por scroll entre start/end frame (patrón Apple: secuencia de imágenes en canvas con scrub). No verificado en ejecución.
- Transiciones entre páginas o secciones: fundidos y pin por sección (patrón Apple; no verificado en vivo).
- Tipografía en movimiento: titulares gigantes de una palabra + juego de palabras en subtítulos; copy como protagonista ("Did Anyone Read The Copy?" es su "Five Word Speech").
- Hover, cursor y toque: selector de color por pestañas ("iMac in Blue"… "iMac in Silver") con vistas frontal/lateral/trasera/cenital por color; selector "iMac model" para comparar; AR Quick Look.
- WebGL / 3D / shaders / partículas: no (imágenes/video + AR .usdz).
- Color y composición: fondo blanco/neutro y los siete colores del producto (Blue, Purple, Pink, Orange, Yellow, Green, Silver) como sistema cromático; mucha área en blanco.
- Sonido: no.
- Móvil: misma estructura, secuencias servidas en tamaños por breakpoint (patrón Apple).
- Efecto "wow" (lo que la gente grabaría con el celular): cambiar el color del iMac y ver toda la escena re-teñirse; secuencias de producto que giran con el scroll.
- Aplicable a invitaciones (1–5) y cómo: 4. **Menú de personalización**: el selector de color por pestañas que re-tiñe la escena entera es el modelo exacto para que la pareja elija la paleta de su invitación. **Página del evento**: secuencias de cuadros (video exportado a WebP/JPG) con scrub por scroll para mostrar el venue o el vestido girando; titulares de una sola palabra gigante por sección.

### Nominees destacados (Function, nota breve)

- **Fondation Cartier — AREA 17 (Nominee 2026)**, **Clay — Clay Global (Nominee 2026)**, **Centre for Future Generations — Cast from Clay (Nominee 2026)**, **Cabot Cape Breton (Nominee 2025)**, **Dropbox Brand Website (Nominee 2025; ganador en UX, ver ficha ahí)**, **Shopify Summer '24 Edition (Nominee 2025)**: sin ficha propia.

---

# CATEGORÍA: Best Home Page

(The Renaissance Edition – Shopify, Webby Winner 2026 en esta categoría: ver ficha en Visual Design – Aesthetic.)

## Jesko Jets — The First The Last

- Premio: People's Voice · Best Home Page · 2026 (Awwwards SOTD 20 ene 2026)
- URL del sitio: https://jeskojets.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-home-page/363546/jesko-jets) | Awwwards (https://www.awwwards.com/sites/jesko-jets) | UI UX Showcase (https://uiuxshowcase.com/industrial-design/jesko-jets-modern-private-aviation) | listado Made in Webflow (https://webflow.com/made-in-webflow/website/jeskojets)
- Pudo leerse el sitio en vivo: no (sitio Webflow no indexado en resultados; ficha de fuentes secundarias)
- Librerías o tecnología detectadas o documentadas: Webflow + Figma (Awwwards). Al ser Webflow, el movimiento es muy probablemente Webflow Interactions/GSAP (GSAP está integrado en Webflow desde 2025) — no verificado.
- Apertura / loader: hay **Preloader** destacado en Awwwards (con video) y una "Homepage Animation" de entrada; detalles no verificados.
- Scroll: "Homepage Scrolling" destacado como elemento con video; etiquetas "Fullscreen" y "Scrolling" (secciones a pantalla completa con imágenes de alto contraste).
- Transiciones entre páginas o secciones: no verificado; hay 404 animado.
- Tipografía en movimiento: UI UX Showcase lo etiqueta "Huge Type": tipografía enorme; "equilibra lujo con contención".
- Hover, cursor y toque: no verificado.
- WebGL / 3D / shaders / partículas: no documentado (parece ser imagen/video + motion de UI).
- Color y composición: marrón oscuro casi negro (#312726) + crema (#FFF8ED); "paletas oscuras, tipografía fuerte e imágenes de alto contraste"; "se siente ingenierizado más que decorativo".
- Sonido: no verificado.
- Móvil: Responsive 7.4/10; "Responsive" aparece dos veces como elemento destacado en Awwwards.
- Efecto "wow" (lo que la gente grabaría con el celular): el preloader + la entrada del hero a pantalla completa con tipografía gigante sobre el jet.
- Aplicable a invitaciones (1–5) y cómo: 4. La **paleta marrón-chocolate + crema** y la tipografía gigante son una receta de lujo sobrio perfecta para bodas. Estructura de **portada**: preloader corto → hero fullscreen con video/foto + nombre gigante → secciones fullscreen con snap. Demuestra que con Webflow/GSAP (sin WebGL) se puede ganar un Webby de Home Page.

## AW Portfolio — Antoine Wodniack

- Premio: Webby Winner · Best Home Page · 2025 (Awwwards SOTD 12 dic 2024 + Dev Award + Portfolio Honors nov 2024)
- URL del sitio: https://wodniack.dev
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-home-page/332383/aw-portfolio) | Awwwards (https://awwwards.com/sites/aw-portfolio) | perfil Awwwards (https://www.awwwards.com/antoinewodniack/) | UI UX Showcase (https://uiuxshowcase.com/portfolio/antoine-wodniack)
- Pudo leerse el sitio en vivo: no (no indexado en resultados)
- Librerías o tecnología detectadas o documentadas: no verificado (el autor es creative developer; Awwwards lo etiqueta "Experimental, Minimal, Retro, Scrolling, Single page, Typography"). Dev Award con 8.4 en Animations/Transitions.
- Apertura / loader: "Intro Animation (Loading)" destacada: hay animación de carga que desemboca en la "Hero Animation".
- Scroll: single page con scroll (etiqueta "Scrolling"); "About Scroll & Interaction" destacado.
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: etiqueta "Typography" y estética "Retro"; no verificado el detalle.
- Hover, cursor y toque: "Contact Hover Animation" destacada; "Work Gallery" y "3D Image Gallery" (galería de imágenes 3D) destacadas.
- WebGL / 3D / shaders / partículas: galería de imágenes 3D (probable WebGL; no verificado).
- Color y composición: rojo intenso (#f40c3f) sobre negro-rojizo (#160000); minimal + retro.
- Sonido: no verificado.
- Móvil: Responsive 7.8/10.
- Efecto "wow" (lo que la gente grabaría con el celular): la galería 3D de imágenes y el hover del contacto.
- Aplicable a invitaciones (1–5) y cómo: 3. **Álbum**: galería 3D de imágenes como pieza de exploración. **Apertura**: intro de carga que se convierte en la animación del hero (no hay "pantalla de carga" separada: la carga ES el inicio de la animación), patrón recomendable para invitaciones.

## YOU=US (destigmatize.ca) — Locomotive

- Premio: People's Voice · Best Home Page · 2025 (Awwwards SOTD; FWA of the Day)
- URL del sitio: https://destigmatize.ca/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-home-page/332472/youus) | case study Locomotive (https://locomotive.ca/en/work/destigmatize) | Lapa Ninja (https://www.lapa.ninja/post/destigmatize)
- Pudo leerse el sitio en vivo: no (no indexado); ficha de fuentes secundarias.
- Librerías o tecnología detectadas o documentadas: Locomotive es la agencia creadora de Locomotive Scroll; no verificado qué usa este sitio en concreto. Lapa Ninja lista las tipografías TWK Everett, Ayer y PP Monument Extended.
- Apertura / loader: hero con declaración sobre familia elegida/comunidad y fin del estigma; "image reveal" e "image zoom" sobre marcos y paneles de imagen + una tarjeta de video.
- Scroll: secciones Hero → propuesta de valor → 4 features → CTA; quiz con tarjetas de pregunta y paneles que se apilan (stacking panels) al avanzar.
- Transiciones entre páginas o secciones: "page transitions" en varios paneles; animación del menú móvil.
- Tipografía en movimiento: text reveal en las tarjetas del quiz; sistema tipográfico mixto (grotesca TWK Everett + serif Ayer + extendida PP Monument Extended), el "=" del nombre como símbolo.
- Hover, cursor y toque: no verificado.
- WebGL / 3D / shaders / partículas: no documentado.
- Color y composición: negro y marrón; fotografía de la comunidad Ballroom; video manifiesto.
- Sonido: video manifiesto (spoken word).
- Móvil: menú móvil animado.
- Efecto "wow" (lo que la gente grabaría con el celular): los paneles del quiz apilándose y los reveals de imagen con zoom en el hero.
- Aplicable a invitaciones (1–5) y cómo: 4. **RSVP**: el patrón de quiz con tarjetas apiladas (una pregunta por tarjeta: ¿asistes?, ¿acompañante?, ¿alergias?, ¿canción?) es el modelo más humano para un RSVP cinematográfico. **Tipografía**: mezcla grotesca + serif + extendida es una combinación editorial elegante para invitaciones.

### Nominees destacados (Home Page, nota breve)

- **Phantom.Land — Phantom (Nominee 2026)**, **Mission Control — Clay Global (Nominee 2026)**, **Siena Film Foundation — Revelium Studio (Nominee 2026)**, **OddCommon Website (Nominee 2025)**, **Superpower.com — Daybreak Studio (Nominee 2025)**, **aircord Website (Nominee 2025)**. Honorees 2026 con interés estético: Explora Journeys (Skywire, cruceros de lujo), Norgram (Set Snail), Mark Woodland (Uncommon). Sin ficha propia.

---

# CATEGORÍA: Best User Experience

## Pentagram Archive — AREA 17 & Pentagram

- Premio: Webby Winner · Best User Experience · 2026
- URL del sitio: https://www.pentagram.com/archive
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-user-experience/363516/pentagram-archive) | sitio en vivo (sólo metadatos: https://www.pentagram.com/archive y páginas de ítem como https://www.pentagram.com/archive/item/41181)
- Pudo leerse el sitio en vivo: parcial (SPA; sólo devolvió <head>). No encontré case study ni reseña técnica. Ficha parcial.
- Librerías o tecnología detectadas o documentadas: no verificado. La meta description del sitio dice: "hemos condensado más de 50 años de nuestra destreza en diseño en una exploración inmersiva… 2,000+ proyectos, desde 1972 hasta el presente y más allá, todo potenciado por Machine Learning" (es decir, navegación por similitud visual con ML).
- Apertura / loader: no verificado.
- Scroll: no verificado (archivo navegable; cada ítem tiene URL propia /archive/item/<id>).
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: no verificado.
- WebGL / 3D / shaders / partículas: no verificado (una exploración "inmersiva" de 2,000 ítems sugiere canvas/WebGL con zoom, pero no lo pude confirmar).
- Color y composición: color de marca rojo Pentagram (#e61428 en tile color).
- Sonido: no verificado.
- Móvil: no verificado.
- Efecto "wow" (lo que la gente grabaría con el celular): presumiblemente el mapa/lienzo de miles de piezas relacionadas por ML; no verificado.
- Aplicable a invitaciones (1–5) y cómo: 3 (provisional). Modelo para el **álbum compartido**: un lienzo explorable de fotos agrupadas por similitud/color/momento en lugar de una grilla. Marcus debería abrirlo en el navegador para confirmar la mecánica.

## The Wildlife Society (wildlife.org) — Chariot

- Premio: People's Voice · Best User Experience · 2026
- URL del sitio: https://wildlife.org
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-user-experience/381848/the-wildlife-society) | anuncio de lanzamiento TWS 5 feb 2026 (https://wildlife.org/tws-launches-new-website/)
- Pudo leerse el sitio en vivo: parcial (artículos del sitio; la home no se leyó)
- Librerías o tecnología detectadas o documentadas: WordPress (sitio de noticias/membresía); sin evidencia de WebGL ni motion avanzado.
- Apertura / loader: hero fotográfico de una manada de lobos en la nieve con el titular "Join Our Pack".
- Scroll: no verificado (sitio de contenido convencional).
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: no verificado.
- WebGL / 3D / shaders / partículas: no.
- Color y composición: nuevo logo y colores de TWS; fotografía de naturaleza a gran formato.
- Sonido: no.
- Móvil: "totalmente ADA-compliant y accesible".
- Efecto "wow" (lo que la gente grabaría con el celular): ninguno de motion; su mérito es UX: base de datos buscable por taxón, región y palabra clave; menú de 5 ítems con dropdowns; sección personalizada "Wildlife News for You" al iniciar sesión.
- Aplicable a invitaciones (1–5) y cómo: 2. Lección de UX, no de motion: **menú de 5 ítems máximo** y contenido personalizado tras login (el invitado ve "su" mesa, "su" menú, "su" hotel).

## Dropbox Brand Website (brand.dropbox.com) — Dropbox Brand Studio + Daybreak Studio

- Premio: Webby Winner · Best User Experience · 2025 + Webby Winner · Best Responsive/Adaptive Design for Mobile · 2025 (+ Nominee Visual Design – Function 2025; Awwwards; Webflow Awards)
- URL del sitio: https://brand.dropbox.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-user-experience/333662/dropbox-brand-website) | sitio en vivo (https://brand.dropbox.com/) | Awwwards case study Daybreak (https://www.awwwards.com/case-study-dropbox-brand-guidelines.html) | Rive blog (https://rive.app/blog/dropbox-launches-interactive-brand-guidelines-site-using-rive) | Creative Bloq (https://creativebloq.com/design/dropboxs-new-brand-identity-website-puts-boring-style-guides-to-shame)
- Pudo leerse el sitio en vivo: parcial (HTML Webflow: textos y estructura de secciones sí; las animaciones corren en JS/Rive y no se observaron)
- Librerías o tecnología detectadas o documentadas: Webflow (llevado "al límite de caracteres de código custom") + JavaScript embebido site-wide; Rive (State Machine + Viewport) para la interactividad; sistema modular para que Dropbox actualice contenido; Figma. Interacciones afinadas "a mano" (200+ issues de QA de timing y breakpoints).
- Apertura / loader: "intro narrativa" que marca el tono; hero con cita de Charles Eames ("los detalles no son los detalles, hacen el diseño") y texto de bienvenida: las guías son "un piso desde el que cualquiera puede construir, no un techo".
- Scroll: "la página empieza a construirse a sí misma a través de las guías conforme el visitante hace scroll"; principio de ritmo: "el sitio no tenía que performar en cada scroll; necesitaba ritmo, picos y pausas". Layouts inclinados, transiciones de scroll y menús de molinete (pinwheel) probados y luego suavizados.
- Transiciones entre páginas o secciones: botón "Partner info" con transición de color claro↔oscuro "cronometrada para coincidir con la dilatación del ojo humano"; secciones: Framework, Voice & Tone, Logo, Typography, Iconography, Color, Imagery, Motion.
- Tipografía en movimiento: widget de tipografía con manipulación de fuente variable (búsqueda binaria para ajustar tamaño, sliders finos, pares de caracteres sincronizados).
- Hover, cursor y toque: chips de color con easing no lineal y grilla propia "para evitar colisiones de hover"; pestañas del menú que se estiran con squash-and-stretch (curva obtenida por regresión cuártica sobre keyframes); editor Bézier que anima el vuelo de un avión de papel (página Motion); tiles de imagen redimensionables con bounding boxes; herramienta de dibujo (página Framework); carrusel interactivo de iconografía (Rive).
- WebGL / 3D / shaders / partículas: no (Rive + JS + CSS).
- Color y composición: sistema de color vivo de Dropbox (herencia del rebrand de COLLINS 2017: aviones, molinetes, pestañas de folder), fondos claro/oscuro alternados.
- Sonido: no.
- Móvil: ganó también Best Responsive/Adaptive Design for Mobile 2025; cada interacción "afinada manualmente para responsividad y rendimiento".
- Efecto "wow" (lo que la gente grabaría con el celular): el editor Bézier que hace volar el avión de papel y las pestañas que se estiran como chicle.
- Aplicable a invitaciones (1–5) y cómo: 5 para el **menú de personalización** de la plataforma: chips de color con easing, widget de tipografía variable con sliders, tiles de imagen redimensionables = exactamente el editor que necesita la pareja para personalizar su invitación. Y el principio "ritmo: picos y pausas" es la mejor regla para una invitación cinematográfica (no todo tiene que moverse). Rive + Webflow demuestra que no hace falta WebGL para ganar UX y Mobile.

## 10 Years of Wrapped — Spotify (in-house)

- Premio: People's Voice · Best User Experience · 2025 + People's Voice · Best Data Visualization · 2025
- URL del sitio: https://ourcasestudy.byspotify.com/wrapped-10year (case study); experiencia: Spotify Wrapped 2024 (app + web)
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-user-experience/338531/10-years-of-wrapped) | It's Nice That (https://itsnicethat.com/features/spotify-wrapped-2024-graphic-design-041224) | Spotify Engineering sobre animación de Wrapped (https://engineering.atspotify.com/2024/1/exploring-the-animation-landscape-of-2023-wrapped)
- Pudo leerse el sitio en vivo: no (la experiencia es efímera y personalizada; fuentes secundarias)
- Librerías o tecnología detectadas o documentadas: enfoque híbrido documentado por Spotify Engineering: **Lottie** (After Effects → JSON servido desde backend, "Lottie-first siempre que sea práctico") para animaciones de marca genéricas; **código nativo** (transformaciones de vistas/capas, manipulación de paths, gradientes, blurs) para las visualizaciones personalizadas con datos del usuario (p. ej., Audio Aura: la frecuencia de escucha por género mapea a intensidad de color; Sound Town: la animación aterriza en la ubicación del usuario). Tipografía Spotify Mix (primera vez en Wrapped).
- Apertura / loader: intro de marca: formas iridiscentes azul/morado se desplazan sobre fondo amarillo y aparece "2024 WRAPPED" junto al logo que se asienta al centro.
- Scroll: no es scroll: formato de **historias verticales** (tap para avanzar) con tarjetas de estadísticas sobre fondos planos o degradados.
- Transiciones entre páginas o secciones: entre tarjetas: morphs y cortes animados (2022 morphing, 2023 carta de solitario que gira, 2023 "genre sandwich").
- Tipografía en movimiento: la tipografía "es el elemento gráfico principal, repetida y remodelada por el lienzo"; números gigantes (minutos escuchados).
- Hover, cursor y toque: tap/hold para avanzar/pausar; tarjeta que se voltea (card flip) con interacción; compartir a redes como salida principal.
- WebGL / 3D / shaders / partículas: formas 3D saturadas (azul, rosa, rojo sobre negro) renderizadas como video/Lottie; no WebGL en tiempo real documentado.
- Color y composición: "a todo volumen": degradados + planos sólidos; amarillo con borde escalonado azul/morado; rosa-negro para podcasts; verde lima en exterior; tema "reinvención y evolución" con loops.
- Sonido: sí (previews de canciones del usuario).
- Móvil: nativo móvil primero; paridad entre plataformas gracias a Lottie.
- Efecto "wow" (lo que la gente grabaría con el celular): tus propios datos convertidos en tarjetas animadas compartibles.
- Aplicable a invitaciones (1–5) y cómo: 5. El formato **"historias" de tarjetas verticales con tap** es el modelo natural para la invitación móvil (tarjeta 1: nombres; 2: fecha con cuenta regresiva; 3: lugar; 4: dress code; 5: RSVP) y para un "Wrapped de la boda" post-evento en el álbum (cuántas fotos, canción más bailada, invitado más fotografiado). Técnica: Lottie para lo genérico + animación nativa/JS para lo personalizado (nombres, números).

### Nominees destacados (UX, nota breve)

- **Terminal Industries — REJOUICE (Nominee 2026)**, **Paul Smith Collectors Club — Limesharp (Nominee 2026)**, **Cash App Brand Guidelines (Nominee 2026)**, **Language Inclusion — Hook (Nominee 2025)**, **NatGeo Ancient Practice, Future Promise (Nominee 2025)**, **Webex Workplace Designer — Cisco (Nominee 2025)**: sin ficha propia. REJOUICE (Terminal Industries) es una agencia de alto nivel en motion; vale la pena verla.

---

# CATEGORÍA: Best User Interface

## DICH™ Fashion — BL/S® (Blacklead Studio)

- Premio: Webby Winner · Best User Interface · 2026 (Awwwards SOTD 9 jun 2025)
- URL del sitio: https://dich-fashion.webflow.io/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-user-interface/363972/dich-fashion) | Codrops case study (https://tympanus.net/codrops/2025/06/02/dich-fashion-a-new-era-of-futuristic-fashion/) | Awwwards (https://www.awwwards.com/sites/dichtm-fashion)
- Pudo leerse el sitio en vivo: no (Webflow no indexado; el case study de Codrops escrito por el autor es muy detallado)
- Librerías o tecnología detectadas o documentadas: Webflow + código custom; GSAP (preloader y animaciones); Lottie (preloader hecho en After Effects); Spline (monstruo 3D y piedra modelados en Blender; pasaron de .fbx a .glb por rendimiento: "a veces el arreglo no está en el diseño, está en el formato"); Unicorn Studio (estelas de cursor); canvas 2D con `getImageData()` para el footer; IntersectionObserver para lazy-load; imágenes AVIF con fallback; tipografía T-12 (ligaduras numéricas "alienígenas pero elegantes").
- Apertura / loader: preloader con triple función: dar tiempo de carga a un sitio pesado en media, servir de "punto de permiso" para el audio (los navegadores bloquean autoplay) y fijar el mood antes del scroll. Timeline GSAP: overlay se desvanece en 0.25 s → líneas de entrada en 1.25 s tras 1 s de delay → botón **Enter** a los 5.25 s. Las secciones pesadas se renderizan sólo cuando termina el preloader.
- Scroll: indicador de sección que se actualiza con **scramble text** ("reflejar dónde estás en la página"); una piedra 3D en Spline orbita ligada al scroll vía Webflow Interactions ("movimiento con gravedad"); marquee CSS continuo en desktop (≥992px).
- Transiciones entre páginas o secciones: variante de cursor "glimmer apenas visible" durante transiciones; no se detalla más.
- Tipografía en movimiento: scramble del indicador; en el footer la palabra "DICH" se revela en hover dentro de líneas animadas en canvas (muestreo de brillo + curvas cuadráticas) ("WebGL Text" según Awwwards).
- Hover, cursor y toque: estelas de cursor en tres densidades (mínima en landing, densa en case studies, sutil en transiciones); HUD con coordenadas X/Y en vivo que sigue al cursor (desactivado ≤768px); un **monstruo 3D que sigue al cursor** (Spline); "Info Drop" en productos; card slider; menú destacado.
- WebGL / 3D / shaders / partículas: Spline (monstruo, piedra) y canvas 2D; sin dark mode ni filtros glitch.
- Color y composición: "futurismo suave": degradados suaves, aire, "polvo pastel"; cada sección con su propia temperatura de color ("soleado, extraño, vivo"); amarillo pálido (#FFFF82) y durazno (#FFDFC4); marco decorativo que escala con vw/vh. "La mayoría de las UIs futuristas se sienten frías. Queríamos calidez, suavidad, una visión del futuro poética, no sintética".
- Sonido: sí, música de fondo habilitada por el botón Enter; el 404 quedó en silencio por decisión.
- Móvil: HUD de cursor desactivado en móvil; lazy-load por secciones; AVIF; arreglos específicos para Safari.
- Efecto "wow" (lo que la gente grabaría con el celular): el monstruo 3D que te sigue con la mirada y el texto "DICH" que se dibuja con líneas al pasar el cursor por el footer.
- Aplicable a invitaciones (1–5) y cómo: 5. **Apertura de la invitación**: el patrón "preloader → botón Enter que desbloquea la música" es EXACTAMENTE lo que necesita una invitación con canción (los navegadores exigen gesto del usuario para audio). Timeline de 5 s con líneas que entran. **Paleta pastel cálida con degradados y "polvo"** para XV años. **Indicador de sección con scramble** para "Ceremonia / Recepción / Fiesta". El canvas que revela texto con líneas al hover sirve para los nombres de los novios.

## Google Store — BASIC/DEPT®

- Premio: People's Voice · Best User Interface · 2026 + People's Voice · Best Mobile Visual Design – Function · 2026 (+ Nominee Best Mobile UX 2026; Best Practices 2025)
- URL del sitio: https://store.google.com (entrada: https://www.deptagency.com/awards/google-store-translating-hardware-into-human-terms/)
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-user-interface/378591/google-store) | BASIC/DEPT case study (https://basicagency.com/case-studies/google-ecommerce-web-design) | 9to5Google sobre el rediseño nov 2025 (https://9to5google.com/2025/11/12/google-store-black-friday-2025-redesign/)
- Pudo leerse el sitio en vivo: no (ficha breve; e-commerce corporativo)
- Librerías o tecnología detectadas o documentadas: no verificado (stack interno de Google).
- Apertura / loader: sin loader (e-commerce).
- Scroll: no verificado; la línea del premio "translating hardware into human terms" apunta a páginas de producto que explican hardware en lenguaje humano.
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: rediseño de nov 2025: "barra superior en forma de píldora que muestra un menú al pasar el cursor o tocar, en lugar de llevarte directo a la página", permitiendo ir directo a un listado de producto; énfasis en las 8 tiendas físicas "Locations".
- WebGL / 3D / shaders / partículas: no verificado.
- Color y composición: sistema Material/Google (blancos, grises, acentos de color de producto).
- Sonido: no.
- Móvil: ganó Mobile Visual Design – Function: UI de compra limpia en móvil.
- Efecto "wow" (lo que la gente grabaría con el celular): ninguno de motion; su mérito es claridad.
- Aplicable a invitaciones (1–5) y cómo: 2. **Nav en píldora flotante** con menú al tocar: patrón útil para la página del evento en móvil (Ceremonia · Recepción · Hospedaje · RSVP).

## Rijksmuseum Collection Online — Fabrique & Q42

- Premio: Webby Winner + People's Voice · Best User Interface · 2025 (European Design Awards Gold 2025)
- URL del sitio: https://www.rijksmuseum.nl/en/collection
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-user-interface/333807/rijksmuseum-collection-online) | European Design Awards (https://awards.europeandesign.org/winner/261930) | Q42 Engineering (https://engineering.q42.nl/rijksmuseum-collection-online/) | nota de prensa Rijksmuseum (https://www.rijksmuseum.nl/en/press/press-releases/rijksmuseum-launches-collection-online)
- Pudo leerse el sitio en vivo: no (ficha de fuentes secundarias; categoría prioritaria pero el sitio es una base de datos, no una pieza de motion)
- Librerías o tecnología detectadas o documentadas: Elasticsearch (texto completo y facetas) + Neo4j (grafo para recomendaciones y "páginas nodo"), Linked Open Data vía SPARQL (~238 consultas), C# para importar RDF; front-end no documentado.
- Apertura / loader: buscador central con autocompletado, sugerencias de nodos y filtros de relación; pestañas de resultados (objetos, biblioteca, historias de visitantes).
- Scroll: exploración "sin fin": "seguir haciendo clic hacia el siguiente tema"; 800,000 obras en alta resolución.
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: **Art Explorer** (preguntas como "¿Qué amas?" o "¿Cómo sería tu retrato?" que devuelven resultados visuales sorprendentes); botón "Create" para guardar en tu **Galería de Honor** personal; 250,000 usuarios y 6,000 cuentas en 6 semanas.
- WebGL / 3D / shaders / partículas: no.
- Color y composición: interfaz neutra que deja protagonismo a las obras (no verificado detalle).
- Sonido: no.
- Móvil: no verificado.
- Efecto "wow" (lo que la gente grabaría con el celular): el Art Explorer que te arma una galería a partir de una pregunta.
- Aplicable a invitaciones (1–5) y cómo: 3. **Álbum compartido**: "Galería de Honor" personal = cada invitado crea su propia selección de fotos del evento; búsqueda por relaciones (personas, mesa, momento) con grafo. La idea de "exploración sin fin por temas relacionados" también sirve para el álbum.

### Nominees destacados (UI, nota breve)

- **Porsche Motorsport — AKQA (Nominee 2026, también Honoree Aesthetic)**, **X, The Moonshot Factory (Nominee 2026)**, **50 States 50 Stories — Google Workspace (Nominee 2026)**, **Harvard Innovation Labs — Upstatement (Nominee 2025)**, **Learn About — Google (Nominee 2025)**, **Radio Free Europe — WDG (Nominee 2025)**, **strategy+business — PwC (Nominee 2025)**: sin ficha propia.

---

# CATEGORÍA: Best Navigation/Structure

## Ottografie (2025) — Exo Ape

- Premio: Webby Winner · Best Navigation/Structure · 2026 (Awwwards SOTD 18 feb 2025 + Dev Award)
- URL del sitio: https://www.ottografie.nl/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-navigationstructure/363523/ottografie) | Awwwards case study "Ottografie reinvented" (https://www.awwwards.com/ottografie-reinvented.html) | Awwwards site (https://www.awwwards.com/sites/ottografie-2025) | Codrops Exo Ape (https://tympanus.net/codrops/2026/02/09/exo-ape-crafting-unforgettable-digital-journeys/)
- Pudo leerse el sitio en vivo: no (no indexado); ficha de case study de la agencia.
- Librerías o tecnología detectadas o documentadas: Nuxt.js, Storyblok CMS (20+ layouts) + Storyblok Image Service y srcsets para precargar imágenes de alta resolución, Vercel; "actualizaciones de estado de UI en tiempo real". Meta keywords de Codrops mencionan WebGL y GSAP para el estudio en general (no verificado para este sitio).
- Apertura / loader: no verificado.
- Scroll: "scroll sin cortes por todos los proyectos"; el contenido va "de vistas amplias a detalle fino". Etiquetas: Big Background Images, Unusual Navigation, Transitions, Microinteractions.
- Transiciones entre páginas o secciones: Animations/Transitions 8.6/10 en Awwwards; "mapearon cada estado de la UI dinámica para que las conexiones se sintieran intuitivas". Mecanismo no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: **un único elemento de UI dinámico** que "actúa como navegación, en otros momentos como herramienta de zoom o como pista sutil"; se adapta al contenido y a las interacciones. En la galería se convierte en lupa para inspección de cerca. El visitante puede cambiar el fondo entre varios niveles de contraste.
- WebGL / 3D / shaders / partículas: no documentado (fotografía protagonista; "la tecnología se desvanece en el fondo").
- Color y composición: marfil cálido (#F5F0EB) y negro (#181716); fotografía de moda/belleza a sangre; biografía con el fotógrafo como "siluetas de color atmosféricas" por capítulo.
- Sonido: no verificado.
- Móvil: Responsive 8.2/10; en móvil la UI dinámica "toma el protagonismo con sensación de app" y la navegación se hace con gestos tipo redes sociales ("tap para siguiente").
- Efecto "wow" (lo que la gente grabaría con el celular): una sola "pastilla" de interfaz que se transforma en menú, lupa o pista según el contexto; sentirse "dentro de un entorno, no de un portafolio".
- Aplicable a invitaciones (1–5) y cómo: 5. **Álbum compartido y página del evento**: un solo control flotante que cambia de función (menú → lupa sobre la foto → "siguiente") y **"tap para siguiente"** en móvil. **Selector de fondo (claro/oscuro/contraste)** para ver las fotos. Y la regla de Exo Ape: "el carácter digital y el toque humano son el lujo definitivo": menos efectos, mejor ejecutados.

## Netflix Ads — BASIC/DEPT®

- Premio: People's Voice · Best Navigation/Structure · 2026 (+ Honoree Best Responsive/Adaptive Design for Mobile 2026)
- URL del sitio: https://advertising.netflix.com/en-us
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-navigationstructure/378594/netflix-ads)
- Pudo leerse el sitio en vivo: no (URL no indexada en resultados; no encontré case study). **No pude verificar** qué hace el sitio en pantalla.
- Librerías o tecnología detectadas o documentadas: no verificado.
- Apertura / loader · Scroll · Transiciones · Tipografía · Hover · WebGL · Color · Sonido · Móvil: no verificado. Lo único seguro: es el sitio B2B de Netflix para anunciantes, premiado por arquitectura de información y con mención en responsive móvil; BASIC/DEPT es la misma agencia de Google Store.
- Efecto "wow": no verificado.
- Aplicable a invitaciones (1–5) y cómo: 1 (sin datos). Marcus puede abrirlo para ver cómo estructuran mucho contenido corporativo con la estética oscura de Netflix.

## Reown — Not a Number (con Norgram y Modem)

- Premio: Webby Winner · Best Navigation/Structure · 2025
- URL del sitio: https://reown.com
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-navigationstructure/324151/reown) | sitio en vivo (https://reown.com/home)
- Pudo leerse el sitio en vivo: parcial (HTML Next.js: textos y estructura sí; animaciones no observables). Nota: el sitio actual (2026) puede haber cambiado desde la versión premiada (2025).
- Librerías o tecnología detectadas o documentadas: Next.js (`/_next/image`), Sanity CMS (cdn.sanity.io), videos .mp4/.webm en hero y secciones; sin rastro de GSAP/Three en el HTML servido (no concluyente).
- Apertura / loader: hero "Infrastructure for blockchain app development." con dos CTAs y video.
- Scroll: página larga por bloques: "Trusted by" → "Our solutions" → 4 bloques de producto (login, pagos, insights, multichain) → "Build any onchain app" → artículos → cierre.
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: nav superior: Solutions, Use Cases, Pricing, Company + Learn, Docs, Demo, Log in (mega-menú no visible en HTML).
- WebGL / 3D / shaders / partículas: no (videos).
- Color y composición: no verificado (Norgram, estudio danés de identidad, firma el diseño: estética minimal/nórdica).
- Sonido: no.
- Móvil: no verificado.
- Efecto "wow": no verificado; el premio es por estructura.
- Aplicable a invitaciones (1–5) y cómo: 2. Arquitectura clara por bloques y footer de 4 columnas; lección: cada bloque = una promesa + un medio (video) + un CTA.

## Ricola ("Our Story") — DEPT®

- Premio: People's Voice · Best Navigation/Structure · 2025
- URL del sitio: https://www.ricola.com/en-gb/discover/our-story/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-navigationstructure/333037/ricola) | DatoCMS showcase (https://datocms.com/partners/dept/showcase/ricola) | nota de prensa Ricola sobre el rebrand (https://ricola.com/en/about/press-releases/traditional-swiss-brand-ricola-launches-new-global-brand-design)
- Pudo leerse el sitio en vivo: parcial (una página de prensa del mismo sitio; la página "Our Story" premiada no se leyó)
- Librerías o tecnología detectadas o documentadas: Astro + Vue ("Component Islands": estático en CDN + partes dinámicas en cliente), DatoCMS headless, Shopify (D2C), arquitectura MACH. Captura del showcase: "efecto de scroll vía front-end" y "desarrollo front-end juguetón".
- Apertura / loader: no verificado.
- Scroll: la página "Our Story" tiene efecto de scroll (no verificado el detalle: probablemente narrativa de la historia de la marca con ilustraciones botánicas).
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: navegación principal con flyout: Home · Products (Herbal Drops, Drink Cubes, Instant Teas) · Discover (Our Story, Herbs, Blog, Visit Ricola) · About; selector de mercado/idioma.
- WebGL / 3D / shaders / partículas: no documentado.
- Color y composición: identidad de Lewis Moberly: cubo ámbar, hierbas ilustradas por una artista botánica, keyline blanco, trapecio histórico; paisajes panorámicos de los Alpes por sabor.
- Sonido: no.
- Móvil: vista de producto móvil en el showcase; sitio estático rápido.
- Efecto "wow": no verificado.
- Aplicable a invitaciones (1–5) y cómo: 3. **Página del evento**: "Our Story" como narrativa de scroll con ilustración botánica (muy usada en bodas: flores, hojas) y arquitectura Astro (estático + islas) = rendimiento excelente en móvil para invitaciones con mucha imagen.

### Nominees destacados (Navigation, nota breve)

- **Cleo AI — OddCommon (Nominee 2026)**, **ShieldAI — TinyWins (Nominee 2026)**, **Vestwell (Nominee 2026)**, **Andre Bato Corp (Nominee 2025)**, **TLC Healthcare — Frank Digital (Nominee 2025)**, **Ubisoft x Google Paris AR Geospatial — Monks (Nominee 2025)**. Honorees 2026: Flanders DC (Base Design), Moncler.com (R/GA): sin ficha propia.

---

# CATEGORÍA: Technical Achievement

## Bruno's Portfolio (bruno-simon.com, versión 2025) — Bruno Simon / Creative Journey

- Premio: Webby Winner + People's Voice · Technical Achievement · 2026
- URL del sitio: https://bruno-simon.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/technical-achievement/370083/brunos-portfolio) | Awwwards case study escrito por Bruno Simon (https://www.awwwards.com/brunos-portfolio-case-study.html)
- Pudo leerse el sitio en vivo: no (es una experiencia WebGPU; ficha del case study del autor, muy detallado). Código front-end open source en GitHub (MIT).
- Librerías o tecnología detectadas o documentadas: **Three.js con WebGPU** (fallback WebGL automático), **TSL** (Three Shading Language: shaders escritos en JavaScript: "una de las razones principales del rebuild"), pipeline Blender donde el NOMBRE de cada objeto define su comportamiento (p. ej. "refLandingPhysicalFixed" → cuerpo físico fijo expuesto como "landing"; Empties definen colisionadores, respawns y límites de área), motor de física (no nombrado en el case study), DRACO (cuantización), texturas ETC1S/UASTC (KTX2), instancing, frustum culling, textura-paleta por UV en lugar de vertex colors, moderación con el modelo gratuito de OpenAI, 3 pistas CC0 de Kounine, GarageBand para audio de intro/transiciones.
- Apertura / loader: no documentado en el case study (no verificado); hay "audio de intro".
- Scroll: no hay scroll tradicional: la interfaz está hecha de modelos 3D y se recrean "clics, scroll, teclado y gestos táctiles" en 3D; "incluso se puede navegar con gamepad". Se conduce un coche por un mundo.
- Transiciones entre páginas o secciones: por desplazamiento físico en el mundo (áreas con límites); audio de transición.
- Tipografía en movimiento: textos como geometría 3D (UI sin HTML).
- Hover, cursor y toque: conducir, chocar, recoger galletas (contador compartido), caer al abismo (contador), "Whispers" (mensajes cortos sobre llamas con bandera del país, máx. 30 activos, moderados), altar con "un giro que no voy a spoilear", circuito con leaderboard top 10 que se reinicia a diario, logros (fáciles, difíciles y crípticos) que desbloquean skins del vehículo.
- WebGL / 3D / shaders / partículas: ~78,400 briznas de pasto de un solo triángulo en una sola geometría con loop lateral; agua pintada en Blender reutilizada para las ondas de orilla; árboles (abedul, roble, cerezo) con follaje en planos que miran a cámara y hojas por SDF que se encogen frente al coche; **clima y estaciones sincronizados para todos**: ciclo día-noche, lluvia que salpica el agua, nieve que se acumula y congela el agua, hojas que caen en otoño, tormentas con relámpagos.
- Color y composición: low-poly estilizado con paleta por textura; no se especifican hex.
- Sonido: sí, muy elaborado: música CC0, ambiente (aves, grillos, olas, viento, truenos), **audio espacializado** ("si un emisor está a tu izquierda lo oyes por la izquierda"), sonidos del vehículo (resortes, motor, llantas, turbo, claxon), UI con un solo sonido de clic cuyo playback rate varía al cerrar.
- Móvil: "cambia automáticamente a un preset de menor calidad": se desactivan blur del agua y profundidad de campo y baja la resolución del shadow map.
- Efecto "wow" (lo que la gente grabaría con el celular): el clima real cambiando mientras conduces, la nieve congelando el lago, y los mensajes de otros visitantes ardiendo en llamitas con su bandera.
- Aplicable a invitaciones (1–5) y cómo: 3 como pieza completa (demasiado pesada), pero 5 en ideas puntuales: **Álbum/página del evento**: "Whispers" = mensajes de los invitados flotando en el escenario 3D con su nombre; **clima sincronizado** = la invitación cambia de día a noche según la hora real del invitado o se nieva en diciembre; **presets de calidad automáticos** para móvil; **un solo sonido de UI con pitch variable** para RSVP. Y la técnica de nombrar objetos en Blender para definir comportamiento es oro para una plantilla 3D reutilizable por evento.

## SIGNS — HELLO MONDAY/DEPT® & NVIDIA

- Premio: People's Voice · Technical Achievement · 2025 (+ Webby Winner · Responsible Innovation · 2025)
- URL del sitio: https://sweetjellybeans.com/award-cases/signs/ (case) · plataforma: signs-ai.com
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/technical-achievement/342885/signs) | blog NVIDIA (https://blogs.nvidia.com/blog/ai-sign-language)
- Pudo leerse el sitio en vivo: no (ficha breve; la plataforma requiere cámara)
- Librerías o tecnología detectadas o documentadas: avatar 3D que demuestra señas de ASL; IA que analiza la webcam en tiempo real y da retroalimentación sobre el signo del usuario; rastreo de manos y dedos (aún no cara/cabeza); dataset objetivo de 400,000 clips / 1,000 palabras validado por intérpretes; construido por DEPT LABS con la American Society for Deaf Children y evaluado por RIT.
- Apertura / loader · Scroll · Transiciones · Tipografía: no verificado.
- Hover, cursor y toque: interacción principal = **tu cuerpo frente a la cámara** (feedback en vivo), grabación para contribuir al dataset.
- WebGL / 3D / shaders / partículas: avatar 3D animado.
- Color y composición: no verificado.
- Sonido: no verificado.
- Móvil: no verificado.
- Efecto "wow" (lo que la gente grabaría con el celular): el avatar te enseña la seña y la IA te corrige al instante.
- Aplicable a invitaciones (1–5) y cómo: 2. Idea lateral para el **álbum**: detección de gestos por cámara (p. ej., un "corazón con las manos" para dejar un like o grabar una felicitación) usando MediaPipe Hands en el navegador.

(Noomo Labs – Noomo Agency, Webby Winner 2025 en esta categoría: ver ficha en Animation.)

### Nominees destacados (Technical Achievement, nota breve)

- **Aurel's Grand Theater — Aurelien Vigne (Nominee 2026)**: ficha propia en "Nominees destacados con ficha"; **Igloo Inc (Nominee 2026)**: ver Aesthetic; **StringTune — Fiddle.Digital (Nominee 2026)**; **First AI-ID Kit — Accenture Song (Nominee 2026)**; Honorees 2026: **Noomo ValenTime** (Noomo), **basement.studio New Website**. 2025: **Android XR — Huge**, **Into the Amazon — NatGeo**, **Paralympics Australia Virtual Stadium — SLIK**. Sin ficha propia.

---

# SECCIÓN: Mobile Features & Design

Nota de cobertura: las páginas de categoría Mobile 2026 del sitio de los Webby usan rutas nuevas ("websites-mobile-sites/...") que devuelven la lista vacía al lector y no están indexadas, así que para 2026 sólo pude confirmar ganadores a través de fichas individuales encontradas por búsqueda: **Dunes & Stars (Webby Winner, Mobile Visual Design – Aesthetic 2026)**, **Lady Gaga (People's Voice, Mobile Visual Design – Aesthetic 2026 y People's Voice, Responsive/Adaptive 2026)** y **Google Store (People's Voice, Mobile Visual Design – Function 2026)**. Quedaron sin identificar: Webby/PV de Best Mobile UX 2026, Webby de Mobile Function 2026, Webby de Responsive 2026 y ambos de Mobile Innovation & Emerging Tech 2026 (categoría nueva en 2026; en 2025 no existía, en su lugar había "Best Mobile User Interface", ganada por Apple Music Replay '24). Nominees/Honorees 2026 vistos: eero (Idol; Nominee Aesthetic + Responsive), Dropbox/McLaren F1 (Honoree Aesthetic, Nominee UX/Function/Innovation), smartPart (Green Stone; Honoree UX + Innovation), Netflix Ads (Honoree Responsive).

# CATEGORÍA: Best Mobile User Experience

## Sing Sing (singsing.movie) — 27b + Antinomy Studio para A24

- Premio: Webby Winner · Best Mobile User Experience · 2025 (Awwwards Honorable Mention 14 oct 2024)
- URL del sitio: https://singsing.movie
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/mobile-features-design/best-mobile-user-experience-mobile-features/326399/sing-sing) | Awwwards (https://www.awwwards.com/sites/sing-sing)
- Pudo leerse el sitio en vivo: no (no indexado). Ficha parcial.
- Librerías o tecnología detectadas o documentadas: no verificado. Etiquetas Awwwards: Clean, Colorful, Fullscreen, Infinite Scroll, Responsive Design, Typography.
- Apertura / loader: no verificado.
- Scroll: scroll infinito a pantalla completa (etiquetas) con entrevistas a Colman Domingo y los realizadores (Greg Kwedar, Clint Bentley, Monique Walton) y presentación de Clarence Maclin.
- Transiciones · Tipografía · Hover · WebGL · Color · Sonido: no verificado (tipografía protagonista según etiqueta; colorido).
- Móvil: premiado precisamente por UX móvil; Awwwards muestra miniaturas desktop y móvil.
- Efecto "wow": no verificado.
- Aplicable a invitaciones (1–5) y cómo: 3 (provisional). Un sitio de película que es básicamente un feed vertical infinito tipográfico y colorido es el formato de "invitación-revista" móvil.

## Song Psychic — Spotify

- Premio: People's Voice · Best Mobile User Experience · 2025
- URL del sitio: https://ourcasestudy.byspotify.com/songpsychic (case) · experiencia: spotify.com/songpsychic (mobile web, feb 2024)
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/mobile-features-design/best-mobile-user-experience-mobile-features/338529/song-psychic) | TechCrunch (https://techcrunch.com/2024/02/29/spotifys-new-song-psychic-is-like-a-magic-8-ball-that-answers-your-questions-with-music) | Spotify Newsroom (https://newsroom.spotify.com/2024-02-29/spotifys-song-psychic-is-ready-to-answer-your-burning-questions/)
- Pudo leerse el sitio en vivo: no (experiencia de campaña ya cerrada; fuentes de prensa)
- Librerías o tecnología detectadas o documentadas: no verificado (web móvil de Spotify, login con cuenta).
- Apertura / loader: se entra por QR o URL en el teléfono; estética de "bola mágica 8 / tarot musical".
- Scroll: no es scroll: **flujo por pasos**: elegir categoría (School, Friends & Family, Love, Career, Life's Greatest Mysteries, My Future, Myself, Style, Lunch) → elegir pregunta prellenada ("¿Le gusto a mi crush?") o escribir la tuya (con sugerencias) → **mantener el dedo en la pantalla** mientras "los colores se arremolinan y suena música mística" → la respuesta es el título de una canción ("You Wish", "Why?", "Eventually") → botón de compartir (WhatsApp, IG Stories, Messenger, Snapchat, X).
- Transiciones entre páginas o secciones: no verificado en detalle.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: gesto **press-and-hold** como ritual (TechCrunch descubrió que "en realidad no hace falta mantener el dedo": es teatro, pero funciona).
- WebGL / 3D / shaders / partículas: colores que se arremolinan (probable shader/canvas; no verificado).
- Color y composición: mística, colores arremolinados; no verificado el detalle.
- Sonido: sí, música mística durante la "lectura".
- Móvil: nativo de móvil web; la prensa reportó algo de lag y un botón atrás que falló.
- Efecto "wow" (lo que la gente grabaría con el celular): poner el dedo, ver el remolino y recibir una canción como respuesta.
- Aplicable a invitaciones (1–5) y cómo: 5. **RSVP ritual**: "mantén el dedo para confirmar" con remolino de color + música de la pareja; **mini-juego para invitados** ("¿Qué canción te dedica la novia?"); tarjeta compartible a Stories como salida. El gesto press-and-hold como momento teatral es barato (pointerdown/up + timer) y memorable.

# CATEGORÍA: Best Mobile Visual Design – Aesthetic

## Dunes & Stars – Brand Experience — Ryze Agency UK (la prensa local acredita a Driving Growth, Dubái)

- Premio: Webby Winner · Best Mobile Visual Design – Aesthetic · 2026
- URL del sitio: https://www.dunesandstars.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/mobile-features-design/best-mobile-visual-design-aesthetic/365026/dunes--stars--brand-experience) | Times of Oman (https://timesofoman.com/article/172030-salalah-based-luxury-desert-expedition-company-recognised-at-new-york-citys-webby-awards)
- Pudo leerse el sitio en vivo: no (no indexado). **No pude verificar** el detalle técnico.
- Librerías o tecnología detectadas o documentadas: no verificado. Ryze Agency UK es la misma agencia de Interstellar Aviation (Nominee 2025 Mobile Aesthetic) y Ford M-Sport Raptor (Nominee 2025 Responsive), con una página "Crafted with Code" de Bellway London en los Webby: perfil de agencia de WebGL/video cinematográfico.
- Apertura / loader · Scroll · Transiciones · Tipografía · Hover · WebGL · Sonido · Móvil: no verificado. Descripción disponible: "una experiencia de marca cinematográfica y emocional inspirada en la escala, el silencio y la belleza de la región" (expediciones de lujo en el desierto de Salalah, Omán; también ganó Brand Messaging y Best Website Design en los Online Design Awards).
- Color y composición: presumiblemente arena/dorado/noche estrellada (por el nombre y la marca); no verificado.
- Efecto "wow": no verificado.
- Aplicable a invitaciones (1–5) y cómo: 3 (provisional). "Cinematográfico, emocional, escala y silencio" es literalmente el brief de una invitación de destino; vale la pena que Marcus lo abra en el celular.

## Lady Gaga – A Digital Home for a Pop Icon (ladygaga.com) — Morningview + Commerce-UI + Yung Studio

- Premio: People's Voice · Best Mobile Visual Design – Aesthetic · 2026 + People's Voice · Best Responsive/Adaptive Design for Mobile · 2026 (+ Webby Winner y People's Voice · Music · 2026; 3 Webbys en 2025 en Entertainment/Music)
- URL del sitio: https://www.ladygaga.com
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/mobile-features-design/best-mobile-visual-design-aesthetic/374444/lady-gaga-a-digital-home-for-a-pop-icon) | case study Commerce-UI (https://commerce-ui.com/work/official-lady-gaga-shopify-hydrogen-website) | Mux case study (https://www.mux.com/case-studies/commerce-ui) | sitio en vivo (https://www.ladygaga.com/en)
- Pudo leerse el sitio en vivo: parcial (HTML con secciones y copy; animaciones no observables)
- Librerías o tecnología detectadas o documentadas: Shopify Hydrogen (React/Remix) para storefront, Sanity CMS (sistema editorial modular propio, varias versiones de home preparadas y una publicada), Mux para video ("el equipo puede subir cualquier tamaño y formato sin preocuparse por la compresión"; objetivo calidad 4K y carga rápida), "presentación 3D innovadora de los álbumes con reproductor integrado" en la sección Music (tecnología 3D no especificada).
- Apertura / loader: home dedicada a la campaña vigente (álbum MAYHEM; luego el single "Abracadabra" con su video); "splash pages dramáticas"; banner-marquee "✶ Incoming message ✶ Next stop: Las Vegas · See you soon".
- Scroll: secciones: 2025 Albums (hero con arte + 7 blurbs de crítica) → Bestsellers (shop) → Latest from Gaga (posts sociales) → Live (tour) → News → LG Vault (videos de archivo).
- Transiciones entre páginas o secciones: no verificado.
- Tipografía en movimiento: no verificado.
- Hover, cursor y toque: galería interactiva en páginas de producto con "fondos degradados personalizables" y "elementos interactivos sutiles que responden al tema del producto".
- WebGL / 3D / shaders / partículas: discografía en 3D con player; "el video es casi parte de la UI y debe comportarse como tal" (Mux).
- Color y composición: cambia por era/campaña (MAYHEM: rojo/negro/naranja según el merch listado: "MAYHEM Orange Logo Hoodie", vinilo zoótropo).
- Sonido: reproductor de música integrado; videos.
- Móvil: **mobile-first** declarado ("los fans usan el teléfono"); la subpágina 3D de música "emula la misma experiencia en desktop"; arquitectura para cientos de miles de visitantes diarios. Resultados: +128 % add-to-cart, +55 % ticket promedio.
- Efecto "wow" (lo que la gente grabaría con el celular): la discografía 3D con música y la home que se transforma por completo en cada lanzamiento.
- Aplicable a invitaciones (1–5) y cómo: 4. **Página del evento**: video-first con streaming adaptativo (Mux/HLS) para que el hero en video cargue rápido en 4G; **sistema de "eras"**: la misma invitación cambia de piel (save-the-date → invitación → día del evento → álbum) publicando versiones de home; **discografía 3D** → "nuestra historia" como carrusel 3D de fotos con canción por capítulo.

(Synthetic Theatre – Daniele Buffa + Unna Studio, Webby Winner 2025 en esta categoría: ficha abajo. Good Things Vending – Secco Studio, People's Voice 2025: ficha abajo.)

## Synthetic Theatre — Daniele Buffa (dirección creativa) + Andreas Antonsson / Unna Studio (desarrollo)

- Premio: Webby Winner · Best Mobile Visual Design – Aesthetic · 2025 (+ Honoree Visual Design – Aesthetic 2025, Nominee Animation 2025; Awwwards SOTD, FWA, 2 Lovies)
- URL del sitio: https://www.synthetictheatre.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/mobile-features-design/best-mobile-visual-design-aesthetic-mobile-features/328658/synthetic-theatre) | landing.love (https://landing.love/sites/synthetictheatre) | Codrops sobre Daniele Buffa (https://tympanus.net/codrops/2026/01/30/from-art-on-the-walls-to-motion-on-the-screen-daniele-buffas-approach-to-design/)
- Pudo leerse el sitio en vivo: no (no indexado); descripción de landing.love bastante concreta.
- Librerías o tecnología detectadas o documentadas: GSAP ("un playground movido por GSAP"); sin 3D/WebGL documentado; imaginería generada con IA.
- Apertura / loader: loader donde "un emblema de línea hace morph" (line-art morph).
- Scroll: "tiras horizontales que avanzan de lado con pistas de progreso" (strips horizontales tipo tira de película con indicadores); etiquetas: Loading, Scroll Animation, Text Animation.
- Transiciones entre páginas o secciones: **wipes de bloques de píxeles** entre proyectos, "fragmentos de tile con glitch", "una esquirla que gira" (teal shard spin), "diamond to hourglass" en el hero, "window interior slide", "pink card slide".
- Tipografía en movimiento: "letras pixeladas gruesas y diminutas leyendas monoespaciadas"; "título FLORAL enorme".
- Hover, cursor y toque: no verificado.
- WebGL / 3D / shaders / partículas: no (GSAP + imágenes).
- Color y composición: "sala de proyección oscura y retro para historias hechas con IA", stills de tira de película en tonos ámbar; paleta "que deriva entre casi negro, oliva y ciruela"; "cromo escaso que deja mandar a la imagen".
- Sonido: no verificado.
- Móvil: ganó la categoría móvil: la composición de tiras horizontales y tipografía pixel se sostiene en pantalla vertical.
- Efecto "wow" (lo que la gente grabaría con el celular): los wipes de píxeles entre historias y el emblema que hace morph al cargar.
- Aplicable a invitaciones (1–5) y cómo: 4. **Álbum/"nuestra historia"**: tira de película horizontal con pasos y pistas de progreso; **transición pixel-wipe** (fácil con una grilla de divs + GSAP stagger) entre capítulos; **loader con monograma en line-art que hace morph** hacia los nombres. Paleta negro/oliva/ciruela/ámbar para bodas nocturnas.

## Good Things Vending — Secco Studio

- Premio: People's Voice · Best Mobile Visual Design – Aesthetic · 2025 (+ Nominee Business Blog/Website 2025)
- URL del sitio: http://goodthingsvending.com
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/mobile-features-design/best-mobile-visual-design-aesthetic-mobile-features/333783/good-things-vending)
- Pudo leerse el sitio en vivo: no (no indexado; no encontré Awwwards ni case study). **No pude verificar** qué hace el sitio.
- Librerías · Apertura · Scroll · Transiciones · Tipografía · Hover · WebGL · Color · Sonido · Móvil: no verificado. Su lema en la ficha: "All Good Things Take Time" (máquinas expendedoras de productos "buenos").
- Aplicable a invitaciones (1–5) y cómo: 1 (sin datos).

# CATEGORÍA: Best Mobile Visual Design – Function

## Mac mini — Apple

- Premio: Webby Winner · Best Mobile Visual Design – Function · 2025
- URL del sitio: https://www.apple.com/mac-mini/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/mobile-features-design/best-mobile-visual-design-function-mobile-features/332646/mac-mini) | sitio en vivo, edición regional (https://www.apple.com/lae/mac-mini/) — nota: la página actual ya es la del modelo 2026 (M6), la premiada fue la del M4 (2024), misma plantilla.
- Pudo leerse el sitio en vivo: parcial (HTML; sin ejecución de JS)
- Librerías o tecnología detectadas o documentadas: stack propio de Apple; imágenes `hero_startframe`/`hero_endframe`, `highlights_mx_startframe/endframe`, `ports_startframe`, `privacy_startframe/endframe` = secuencias controladas por scroll con póster inicial/final; film en HLS (.m3u8) "Watch the film"; dos enlaces AR .usdz ("View in your space", "View with accessories"); modales de comparación (ray tracing on/off); gráficas de benchmark.
- Apertura / loader: hero "Mac mini" + "Little do-it-all." + botón "Watch the film" (video) + Buy.
- Scroll: secciones con juegos de palabras: "Looks small. Lives large." (Design), "Fast and curious." (Performance), "Apt for anything." (AI), "Let your apps fly." (macOS), "One-two punch." (Mac + iPhone), "Plug and slay." (Accessories); cada una con animación start→end frame al hacer scroll; pestañas de "highlights" ancladas; pestañas de categoría (Productivity, Creativity, STEM, Gaming, Coding).
- Transiciones entre páginas o secciones: fundidos por sección (patrón Apple, no verificado en ejecución).
- Tipografía en movimiento: titulares cortos con la segunda frase en negritas como remate.
- Hover, cursor y toque: pestañas, modales, selector "Select your current Mac mini" para comparar, AR.
- WebGL / 3D / shaders / partículas: no (secuencias + AR nativo).
- Color y composición: blanco/negro con el producto plateado; mucho aire.
- Sonido: sólo en el film.
- Móvil: ganó Mobile Function: misma narrativa en vertical, secuencias servidas por breakpoint.
- Efecto "wow" (lo que la gente grabaría con el celular): el Mac mini que se abre/gira con el scroll y el "View in your space" en AR.
- Aplicable a invitaciones (1–5) y cómo: 4. **Página del evento en móvil**: secciones con titular corto + remate en negritas, secuencia start/end frame por sección, y **AR Quick Look (.usdz) del centro de mesa o del vestido** como sorpresa; pestañas ancladas "highlights" = "Lo esencial" (fecha, lugar, dress code, RSVP).

(Google Store – BASIC/DEPT, People's Voice 2025 y 2026 en esta categoría: ver ficha en UI.)

# CATEGORÍA: Best Responsive/Adaptive Design for Mobile

(Dropbox Brand Website – Webby Winner 2025: ver ficha en UX. Lady Gaga – People's Voice 2026: ficha arriba.)

## Kraft Heinz (kraftheinz.com) — Kraft Heinz Digital Experience + Apply Digital

- Premio: People's Voice · Best Responsive/Adaptive Design for Mobile · 2025
- URL del sitio: https://www.kraftheinz.com/en-us/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/mobile-features-design/best-responsiveadaptive-design-for-mobile-mobile-features/338281/kraft-heinz)
- Pudo leerse el sitio en vivo: no (ficha breve, sitio corporativo). **No verificado** en detalle.
- Librerías · Apertura · Scroll · Transiciones · Tipografía · Hover · WebGL · Color · Sonido: no verificado. Sitio corporativo multi-marca construido con Apply Digital (agencia de plataformas composable).
- Móvil: premiado por responsive/adaptive.
- Aplicable a invitaciones (1–5) y cómo: 1.

# CATEGORÍA: Mobile Innovation & Emerging Tech (2026, nueva)

- Ganadores 2026: **no identificados** (ver nota de cobertura). Nominees/Honorees detectados: Dropbox/McLaren F1 (Daybreak Studio; Nominee), smartPart (Green Stone; Honoree).

### Nominees Mobile destacados (nota breve)

- 2025 Aesthetic: **Interstellar Aviation — Ryze Agency UK**, **Shopify Black Friday Live Globe — Shopify** (globo 3D en vivo con ventas), **Utsubo** (estudio creativo japonés, WebGL). 2025 Function: **Rothy's — Pattern**, **Tipalti — Clay**, **Peacock Fight Night — Trailer Park**. 2025 UX: **Apple Intelligence Landing Page**, **Benefit Cosmetics — Pattern**, **The Ringer — Above/Spotify**. 2025 Responsive: **Flow Studio**, **Ford M-Sport Raptor — Ryze**, **Volvo Trucks — Code and Theory**. 2026: **eero — Idol** (Nominee Aesthetic + Responsive), **Dropbox x McLaren F1 — Daybreak** (4 menciones móviles).

---

# CATEGORÍAS DE FICHA BREVE (Features & Design)

# CATEGORÍA: Best Individual Editorial Feature – Ind/Brand/Org

## The Blue Desert — Adoratorio Studio

- Premio: Webby Winner · Best Individual Editorial Feature – Ind/Brand/Org · 2026
- URL del sitio: http://thebluedesert.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-individual-editorial-feature-indbrandorg/370702/the-blue-desert) | Awwwards case study (https://awwwards.com/the-blue-desert.html)
- Pudo leerse el sitio en vivo: no (WebGL; ficha del case study de la agencia)
- Librerías o tecnología detectadas o documentadas: Vue.js, Three.js, GSAP, Howler.js (audio), Blender, gltf-transform, InstancedMesh con ShaderMaterial y vertex shaders, frustum culling; "doble proceso de optimización para desktop y móvil".
- Apertura / loader: la experiencia abre "atravesando las nubes hasta el campamento del caminante" (momento de inmersión temprana fuerte); loader no descrito.
- Scroll: viaje continuo de cámara entre escenas ("los movimientos suaves de cámara que llevan al usuario por las escenas se estudiaron meticulosamente y se rehicieron muchas veces"); dos narrativas en paralelo: la ficción sci-fi de un caminante en un mundo desertificado y "pins" de datos que comparan metas COP21 vs. avance real (R&D para sacar datos de los PDFs).
- Transiciones entre páginas o secciones: el look "arenoso" se extiende a "las transiciones más notorias" (transiciones con textura de arena).
- Tipografía en movimiento: no documentado; la tipografía apoya el look "sand-y".
- Hover, cursor y toque: interacciones por escena: flujo de una cascada, flores que brotan en las copas al tocar, el desierto azul que se regenera al contacto con los "Komai" (blobs).
- WebGL / 3D / shaders / partículas: modelos 3D con acabado "cepillado, suave y cálido"; instancing + shaders; voz en off generada con IA y retocada a mano + banda sonora original + SFX por escena.
- Color y composición: paleta arena/azul, cálida y suave.
- Sonido: sí (Howler.js): voz, música y efectos.
- Móvil: optimización específica; sin más detalle.
- Efecto "wow": atravesar las nubes al inicio y ver el desierto volverse azul al tocarlo.
- Aplicable a invitaciones (1–5) y cómo: 4. **Apertura**: "atravesar las nubes" hacia el lugar del evento (cámara que desciende sobre un paisaje 3D low-poly del venue). **Interacción táctil**: flores que brotan donde toca el invitado (ideal para XV/boda); audio por capítulo con Howler.js.

## Otros ganadores de la categoría (nota breve)

- **2025 Pictures of the Year — National Geographic (People's Voice 2026; también People's Voice Best Use of Photography 2026)**: galería editorial anual de NatGeo (25 imágenes) con piezas interactivas, entre ellas el "Day to Night" del río Boteti de Stephen Wilkes (ficha abajo). URL: nationalgeographic.com/photography/pictures-of-the-year-2025. No leído en vivo.
- **LMI: The Vincent van Gogh Experience — OddCommon (Webby Winner + People's Voice 2025)**: ver ficha en Animation.
- Nominees 2026: Side Hustle Gallery (Kelly Wearstler), Software Is Culture (Figma), Seven Stops Down the Blue Line (Novartis). 2025: Marriott Bonvoy Traveler Kyoto, Docuwebs Thyssen, Century Scale Storage.

# CATEGORÍA: Best Individual Editorial Feature – Media Company

- No pude abrir la página de categoría (ruta no indexada). Según el boletín de Long Lead (https://newsletter.longlead.com/p/webby-awards-winner-journalism-long-lead), **Long Lead ganó el Webby de Best Individual Editorial Feature cuatro años seguidos (2023–2026)**: 2025 con **"Home of the Brave"** (investigación multipartes sobre veteranos sin hogar en LA) y 2026 con **"The Age of Incarceration"** (retratos y entrevistas con sobrevivientes de los campos de detención de japoneses-estadounidenses en la Segunda Guerra). Los People's Voice de 2025 y 2026 quedaron sin identificar. Técnicas no verificadas (Long Lead hace "scrollytelling" fotográfico de formato largo). Aplicable: 2 (modelo editorial de retrato + entrevista para "nuestra historia").

# CATEGORÍA: Best Data Visualization

## WWF – Blue Corridors (bluecorridors.org) — Ode

- Premio: Webby Winner · Best Data Visualization · 2026
- URL del sitio: https://bluecorridors.org/explore/species#tracks
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-data-visualization/364937/wwf--blue-corridors) | WWF Whales (https://wwfwhales.org/news-stories/webby-award-bluecorridors)
- Pudo leerse el sitio en vivo: no. Ficha breve.
- Qué hace: mapa interactivo con ~30 años de datos de rastreo de ballenas (60+ grupos de investigación) superpuestos a rutas de navegación, esfuerzo pesquero y presiones climáticas; "hacer visible lo invisible". Lema Webby: "Just Keep Swimming". Técnica (2D/3D, librerías) no verificada.
- Aplicable a invitaciones (1–5) y cómo: 2. Idea: mapa animado con las rutas de los invitados que viajan al evento ("de dónde vienen") como pieza del álbum.

## Searching for Birds — Visual Cinnamon (Nadieh Bremer) para Google Trends

- Premio: People's Voice · Best Data Visualization · 2026
- URL del sitio: https://searchingforbirds.visualcinnamon.com/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-data-visualization/384216/searching-for-birds) | portafolio Visual Cinnamon (https://www.visualcinnamon.com/portfolio/searching-for-birds/) | FlowingData (https://flowingdata.com/2026/03/09/bird-search-patterns/)
- Pudo leerse el sitio en vivo: no; ficha del portafolio de la autora.
- Librerías o tecnología: d3.js, ilustración a mano en Procreate, Python/R para datos; ~700 especies; asistente "Spark Bird" con IA.
- Qué hace: historia de datos con "un lenguaje visual totalmente a medida de aves ilustradas, metáforas juguetonas y gráficas interactivas personalizadas": un huevo gigante con ~700 especies como celdas, un nido con 25 huevos escalados por popularidad de búsqueda, un mapa de EE. UU. con estados en forma de huevo, una línea de estacionalidad con un búho nival encima; "movimiento sutil y transiciones caprichosas". "Las ilustraciones no son adornos: están incrustadas, son parte integral de la visualización". Móvil con versiones "ligeramente distintas" de cada gráfica.
- Aplicable a invitaciones (1–5) y cómo: 4. Modelo para el **"Wrapped" post-boda del álbum**: datos del evento (fotos por hora, canciones, invitados por ciudad) contados con ilustraciones a mano (flores, anillos, copas) como contenedores de datos, no como adorno.

## Otros ganadores de la categoría (nota breve)

- **NBC Big Board – Powering Data Journalism — Code and Theory (Webby Winner 2025)**: tablero de datos electorales de NBC News (TV + web). Ficha Webby: https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-data-visualization/338330/nbc-big-board---powering-data-journalism. No verificado. Aplicable: 1.
- **10 Years of Wrapped — Spotify (People's Voice 2025)**: ver ficha en UX.

# CATEGORÍA: Best Use of Video or Moving Image

## iPhone 17 Pro / 17 Pro Max Product Site — Apple

- Premio: Webby Winner · Best Use of Video or Moving Image · 2026
- URL del sitio: https://www.apple.com/iphone-17-pro/ (a dic 2026 las ediciones regionales redirigen: "Apple - Redirect"; la página premiada ya fue reemplazada)
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-use-of-video-or-moving-image/374085/iphone-17-pro--17-pro-max-product-site) | intento de lectura en vivo (https://www.apple.com/za/iphone-17-pro/ → redirect)
- Pudo leerse el sitio en vivo: no (redirigida). **No verificado** en detalle; por el patrón Apple (ver iMac y Mac mini) se trata de secuencias de video/imagen controladas por scroll con start/end frames, hero en video HLS y selector de color.
- Aplicable a invitaciones (1–5) y cómo: 3 (por patrón): video hero en HLS + secuencias por scroll.

## A Closer Look: The Boteti River, from sunrise to sunset — National Geographic (foto: Stephen Wilkes)

- Premio: People's Voice · Best Use of Video or Moving Image · 2026
- URL del sitio: https://www.nationalgeographic.com/photography/pictures-of-the-year-2025/graphics/day-to-night-stephen-wilkes
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-use-of-video-or-moving-image/368229/a-closer-look-the-boteti-river-from-sunrise-to-sunset) | PetaPixel sobre la técnica (https://petapixel.com/2025/11/23/how-stephen-wilkes-day-to-night-photos-capture-wildlife-in-an-entirely-different-way)
- Pudo leerse el sitio en vivo: no. Ficha breve.
- Qué hace: pieza interactiva sobre una fotografía "Day to Night" de Wilkes (hasta 1,500 tomas desde un mismo punto durante 18 h en un abrevadero de Botswana, ~50 momentos fusionados en una sola imagen); la web la recorre "del amanecer al atardecer" (recorrido/zoom por la imagen con el scroll; mecanismo exacto no verificado).
- Aplicable a invitaciones (1–5) y cómo: 4. **Álbum / página del evento**: una sola foto panorámica del venue o de la fiesta recorrida de izquierda a derecha con el scroll, con el cielo cambiando de día a noche (gradient overlay + pan). Idea fuerte y barata.

## Into the Amazon — National Geographic + Gladeye

- Premio: Webby Winner + People's Voice · Best Use of Video or Moving Image · 2025 (+ Nominee Technical Achievement 2025; también premio en Immersive)
- URL del sitio: https://www.nationalgeographic.com/into-the-amazon/
- Fuentes consultadas: ficha Webby (https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-use-of-video-or-moving-image/324928/into-the-amazon) | case study Gladeye (https://www.gladeye.com/work/into-the-amazon) | Communication Arts (https://www.commarts.com/webpicks/into-the-amazon)
- Pudo leerse el sitio en vivo: no; fuentes secundarias buenas.
- Librerías o tecnología: "usamos WebGL extensivamente en todo el sitio para mezclar elementos 2D y 3D en una sola experiencia"; framework de orquestación propio que anima WebGL y HTML/React juntos; terreno 3D desde datos de elevación SRTM de la NASA + imágenes Sentinel-2, con nivel de detalle concentrado a lo largo del recorrido GPS de un oso andino; cartografía de Matthew Chwastyk.
- Scroll: scrollytelling lineal por secciones temáticas "con transiciones inmersivas y prompts entre ellas", "movimientos laterales, scroll por escenas tipo 3D y lidar y momentos de descubrimiento"; **easter egg: un scroll en loop infinito inspirado en el ciclo del agua**; mapa interactivo como ruta no lineal.
- Video: video cinematográfico, infografías animadas, indicadores de umbral climático, detrás de cámaras.
- Estilo: "limpio y editorial, tipografía bold con imágenes de alto impacto, pistas del diseño impreso".
- Aplicable a invitaciones (1–5) y cómo: 4. **Página del evento de destino**: terreno 3D del lugar con la ruta hacia el venue; scroll lateral + capítulos con transición; y el easter egg de loop infinito como guiño.

# CATEGORÍA: Best Use of Photography

- **Foam Talent 2024-2025 — Build in Amsterdam (Webby Winner 2026)**: exposición digital de fotografía. Según el "Crafted with Code" de la edición 2021 (https://webbyawards.com/crafted-with-code/foam-talent-2021) y Dutch Digital Design (https://dutchdigital.design/cases/foam-talent-digital-exhibition): Next.js + Vercel + Storyblok, React Three Fiber para una pieza de tela 3D, **Framer Motion** para "animaciones complejas e interpoladas"; "el scroll horizontal imita las paredes de la exposición"; "nunca recortamos una obra: usamos todo el ancho/alto de la pantalla"; **la portada muestra un artista distinto en cada visita** ("abrazar el azar para fomentar el descubrimiento"); transiciones y layouts a medida por artista; contador de visitantes en vivo y reacciones con emoji (hook React consultando un endpoint serverless cada 10 s). Ficha Webby: https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-use-of-photography/364540/foam-talent-20242025. No leído en vivo (edición 2024-25). Aplicable: 5 para el **álbum compartido**: paredes de galería con scroll horizontal, fotos sin recortar, portada aleatoria y reacciones en vivo.
- **2025 Pictures of the Year — National Geographic (People's Voice 2026)** y **Best Pictures of the Year 2024 — National Geographic (Webby Winner + People's Voice 2025)**: galerías editoriales anuales a sangre con piezas interactivas. No verificado en detalle. Aplicable: 3 (galería "25 fotos del año" → "25 fotos de nuestra historia").
- Nominees de interés: Leica – Witness to a Century (The Good Shit Land, 2026), Mark Clennon (Blackpepper, 2026), Jordan Roth (The Unquantifiable, 2026), 250 Years of Birkenstock (AKQA, 2025), iPhone 16 (Apple, 2025).

# CATEGORÍA: Best Use of AI

- **Suno Studio — Suno (Webby Winner 2026)**: DAW web con generación musical por IA. Ficha: https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-use-of-ai/374416/suno-studio. No verificado. Aplicable: 3 (generar la canción de la pareja / jingle de la invitación con IA).
- **Google Cloud: A Generative Web Experience — Google (People's Voice 2026)**: cloud.google.com con experiencia generativa (páginas/respuestas generadas por IA según el visitante). Ficha: https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-use-of-ai/360388/google-cloud-a-generative-web-experience. No verificado. Aplicable: 3 (texto de la invitación/itinerario generado por IA a partir de unas preguntas).
- **Shopify Winter '25 Edition — Shopify (Webby Winner 2025)**: edición de Shopify con asistente IA; mismo linaje técnico que la Renaissance Edition (Hydrogen, View Transitions, CSS scroll-driven, Rive). Ficha: https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-use-of-ai/331432/shopify-winter-25-edition. No verificado.
- **Noomo Beat — Noomo Agency (People's Voice 2025)**: URL https://beat.noomoagency.com. Case study Awwwards (https://awwwards.com/case-study-noomo-beat-personalized-ai-audiovisual-experience.html): quiz (género, mood, tempo, tema, color) → "conforme avanzas, más detalles y luz revelan la escena" (hero: chaqueta 3D) → música generada con Soundraw.io → **escena 3D subterránea que reacciona en tiempo real al ritmo**, outfits que "bailan" al hacer scroll (Clo3D + Wiggle Bones para tela), personalizas paleta y portada de álbum y compartes. Three.js + WebGL + GSAP, DRACO, KTX (−60 % de peso), mobile-first. Aplicable: 5 para el **menú de personalización**: quiz de 5 preguntas que va "iluminando" la escena de la invitación conforme la pareja responde, y escena que reacciona a su canción.

# CATEGORÍA: Best Practices

- **Docusign — BASIC/DEPT® (Webby Winner + People's Voice 2026)**: rediseño corporativo. Ficha: https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-practices/372657/docusign. No verificado. Aplicable: 1.
- **OddCommon Website — OddCommon (Webby Winner 2025; Nominee Best Home Page 2025; Awwwards SOTD 13 mar 2025)**: URL http://oddcommon.com. Awwwards (https://www.awwwards.com/sites/oddcommon-website) destaca: **animación de cursor sobre el logo**, menú, **navegación con scroll horizontal**, sección "Meet the team"; etiquetas Clean, Interaction Design; color de tema #3ea094 (el mismo teal de Elimar). No leído en vivo. Aplicable: 3 (scroll horizontal para "nuestra historia", logo que reacciona al cursor).
- **Google Store — BASIC/DEPT (People's Voice 2025)**: ver ficha en UI.

# CATEGORÍA: Best Trend, Insights or Impact Report

- **Pinterest Predicts 2026 — Pinterest (Webby Winner + People's Voice 2026)** y **Pinterest Predicts 2025 (Webby Winner + People's Voice 2025)**: URL https://business.pinterest.com/pinterest-predicts/ (2026: /pinterest-predicts/2026/). Sólo pude leer metadatos (SPA sobre Contentful). Reporte anual de 21 tendencias ("88 % se han cumplido en 6 años") con nombres como Glamoratti, Gimme Gummy, Mystic Outlands, Cool Blue, Glitchy Glam, Vamp Romantic; grid de visuales de tendencia con panel azul oscuro. Técnicas de motion no verificadas. Aplicable: 3 (las tendencias estéticas 2026 —"Vamp Romantic", "Glamoratti", "Mystic Outlands"— son directamente útiles como nombres/moods de plantillas de invitación).
- Nominees de interés 2026: State of Create (Patreon), Acumen Annual Report (Madeo), TED Fellows Impact Report (Friendly Design Co). 2025: Tinder Year in Swipe: Vision Board (PRZM).

# CATEGORÍA: Best Writing (Editorial)

- **Chronically Online Magazine by Manychat (Webby Winner 2026)**, **Lonely Planet's guide to overtourism in Venice (People's Voice 2026)**, **Pat Tillman: The Battle Within — ESPN (Webby Winner 2025)**, **How Women's Sports Uniforms Became One Of The Biggest Controversies At The 2024 Paris Olympics — Women's Health (People's Voice 2025)**. Categoría de escritura; no se investigaron técnicas visuales. Fichas Webby en https://winners.webbyawards.com/winners/websites-and-mobile-sites/features-design/best-writing-editorial. Aplicable: lección de copy: títulos largos y concretos, voz humana; útil para los textos de la invitación ("Five Word Speech" de los Webby como ejercicio: resumir la boda en cinco palabras).

---

# NOMINEES DESTACADOS CON FICHA (técnicas muy relevantes para invitaciones)

## Phantom.Land — Phantom (Nominee 2026 · Best Visual Design – Aesthetic y Best Home Page)

- URL del sitio: https://phantom.land
- Fuentes consultadas: Codrops "Invisible Forces: The Making of Phantom.land's Interactive Grid and 3D Face Particle System" (https://tympanus.net/codrops/2025/06/30/invisible-forces-the-making-of-phantom-lands-interactive-grid-and-3d-face-particle-system/) | Awwwards (https://www.awwwards.com/sites/phantom-land)
- Pudo leerse el sitio en vivo: no; case study técnico de la agencia muy detallado.
- Librerías: Next/React + **React Three Fiber** (puente DOM↔WebGL), **GSAP con SplitText, CustomEase y ScrollTrigger** ("un solo framework de animación para componentes DOM y WebGL"), clase Three.js vanilla para la grilla, GLSL propio, pipeline de post-proceso, SASS.
- Grilla interactiva: shader de distorsión de lente + viñeta en post-proceso cuya intensidad se tweenea con GSAP (intro plana → estado curvo); efecto ambiente: "la grilla se mueve ligeramente en dirección opuesta" al puntero; al presionar, la cámara hace zoom (z: 0.5) y vuelve al soltar; el arrastre conserva **inercia** con velocidad atenuada.
- Caras de partículas (carrusel de equipo): cada cara = foto a color + mapa de profundidad en escala de grises ("sin modelos 3D"), dos WebP de 256×256 (<15 KB cada uno), ~78,400 partículas (280×280); la densidad de color define el tamaño de partícula; **curl noise** mantiene la cara en movimiento continuo; el mouse rota los puntos; transición entre caras con timeline GSAP de 1.6 s que mezcla texturas y añade ruido que alcanza su pico a la mitad; profundidad de campo propia (tamaño y alpha por distancia). Escaneo con RealityScan en iPhone, Cinema 4D para pases de posición/color.
- Aplicable a invitaciones (1–5) y cómo: 5. **Apertura**: los rostros de los novios/quinceañera como nube de partículas que respira (foto + depth map generado con IA tipo Depth Anything: barato, 30 KB) y se transforma de uno a otro; **álbum**: grilla arrastrable con inercia y distorsión de lente.

## Kaizen — makemepulse (Nominee 2025 · Best Visual Design – Aesthetic; Webby Winner Best Narrative Experience en Immersive 2025; Awwwards SOTD 26 jun 2024 y SOTM)

- URL del sitio: https://kaizen.makemepulse.com
- Fuentes consultadas: Awwwards (https://www.awwwards.com/sites/kaizen) | case study makemepulse (https://www.makemepulse.com/case-study/kaizen)
- Pudo leerse el sitio en vivo: no.
- Qué hace: experiencia narrativa inmersiva en **cuatro capítulos interactivos** (Curiosity, Drive, Precision, Togetherness) guiados por una voz llamada "Inspiration"; etiquetas: Experimental, Animation, Colorful, Storytelling, Microinteractions; paleta crema (#EFEAD7) y azul profundo (#003C74); con música propia y videos por acto. Técnica no verificada en detalle (makemepulse trabaja WebGL/Three.js + audio reactivo).
- Aplicable a invitaciones (1–5) y cómo: 4. Estructura **"cuatro capítulos con voz guía"** = invitación narrada (voz de los novios) por capítulos: Cómo nos conocimos · La propuesta · El día · Te esperamos. Paleta crema + azul profundo es muy "boda elegante".

## Madar — Vide Infra (Nominee 2026 · Best Use of Animation or Motion Graphics)

- URL del sitio: https://madar.sa (según case study)
- Fuentes consultadas: case study Vide Infra (https://videinfra.com/blog/saas-startup-corporate-website-development-madar-case-study) | Awwwards (https://www.awwwards.com/sites/madar)
- Qué hace: home como **viaje 3D por capítulos**: cada capítulo es una ilustración interactiva tipo póster y "líneas brillantes que los conectan funcionan como un camino"; Three.js + shaders propios para las líneas luminosas; animaciones WebGL y de componentes web sincronizadas; **la trayectoria de cámara se calculó para buenos ángulos en todos los tamaños de pantalla, contando con el contenido HTML superpuesto al canvas**; escalado automático de efectos pesados según el hardware; totalmente bilingüe con layout espejado RTL (árabe); fondo navy (#191B1D). Aviso "rota tu dispositivo" en móvil.
- Aplicable a invitaciones (1–5) y cómo: 4. **Página del evento**: capítulos-póster unidos por una línea luminosa (el "hilo" de la historia) que la cámara recorre; degradación automática por hardware; soporte RTL útil si Marcus vende a mercados árabes/hebreos.

## Ribbit — Nyance (Nominee 2026 · Best Use of Animation or Motion Graphics)

- URL del sitio: https://ribbit.dk (estudio de motion de Copenhague)
- Fuentes consultadas: Awwwards case study (https://www.awwwards.com/ribbit-case-study.html) | Communication Arts (https://www.commarts.com/webpicks/ribbit)
- Qué hace: personajes (arquetipos Jester, Explorer, Sage, Outlaw, Creator) que en la home "empujan y jalan" los elementos de UI hasta su lugar y luego quedan en loop idle; el scroll (dirección + progreso) controla esa animación. **Probaron WebGL + spritesheets y lo descartaron** ("no logramos la suavidad en algunos navegadores, sobre todo los de Apple"): cargan cada cuadro como PNG y alternan visibilidad. Página Process = libro/revista que se abre progresivamente con el scroll (transforms CSS manejadas por GSAP y ancladas a la posición de scroll), layout de tira cómica inclinada y menú lateral como índice. Footer: los personajes se esconden en agujeros de ratón y sólo salen al hacer hover sobre el único botón de color (para empujar a "agendar reunión"). GSAP para text reveals, Mux HLS para video, Lottie para íconos, sitio estático desde CMS headless.
- Aplicable a invitaciones (1–5) y cómo: 5. **Personajes ilustrados de los novios** que "colocan" los textos de la invitación (secuencia PNG/WebP controlada por scroll: simple y 100 % compatible con iOS); **"libro que se abre con el scroll"** para el programa del día; personajes que se asoman sólo al hover del botón RSVP.

## Aurel's Grand Theater — Aurelien Vigne (Nominee 2026 · Technical Achievement)

- URL del sitio: https://aurelsgrandtheater.com (según Codrops)
- Fuentes consultadas: Codrops "Behind the Curtain" (https://tympanus.net/codrops/2025/05/20/behind-the-curtain-building-aurels-grand-theater-from-design-to-code/) | Awwwards (https://www.awwwards.com/sites/aurels-grand-theater)
- Qué hace: portafolio como **teatro 3D explorable** con un personajito que salta y rompe objetos, misterios que desbloquean páginas secretas y case studies convencionales. Three.js + Vue/Vite/Pinia + **GSAP (ScrollTrigger, MotionPath, timelines) + Lenis** + Cannon.js (física; 150 ítems físicos, 100+ modelos) + Blender + Substance Painter; shaders GLSL para la cuerda (20 esferas con más densidad física abajo). **Transiciones "inspiradas en el cine"**: timeline de cámara con ease elástico del sótano al teatro y luego un camino CatmullRom con MotionPath y lookAt suave. Galería de libros en About: umbrales de scroll rotan el libro activo hacia la cámara y apilan los demás. Detalle por texturas, no por geometría ("cada polígono cuenta"); FPS limitados a 60/30/10 por sistema; instancing; SFX de colisiones y de "rasgar el boleto" (partículas con CSS keyframes). Mood "nostálgico, pre-digital, Ghibli/Harry Potter".
- Aplicable a invitaciones (1–5) y cómo: 4. **Apertura**: cámara con MotionPath (CatmullRom) que entra al "teatro"/salón del evento; **boleto que se rasga** como gesto de RSVP (partículas CSS); galería de "libros" por scroll para la historia de la pareja; misterios/easter eggs que desbloquean contenido (p. ej. la dirección exacta sólo tras resolver una pista).

## Explora Journeys — Skywire (Honoree 2026 · Best Home Page; Awwwards Nominee may 2026)

- URL del sitio: https://explorajourneys.com
- Fuentes consultadas: Awwwards (https://www.awwwards.com/sites/explora-journeys-1) | nota de prensa Explora (https://explorajourneys.com/il/en/press-and-media/press/explora-journeys-unveils-enhanced-website-and-visual-identity)
- Qué hace: cruceros de lujo; "UI, UX y e-commerce de lujo best-in-class", rediseño del funnel de reserva (selección de suites, huéspedes, confirmación), "Find Your Journey", tarjetas de viaje ("journey cards"); CSS + JavaScript, etiquetas Luxury, Responsive, Interaction Design. Sin WebGL documentado.
- Aplicable a invitaciones (1–5) y cómo: 3. Referencia de **UI de lujo sobria** (mucho blanco, fotografía grande, tarjetas) para la sección de hospedaje/itinerario de bodas de destino y un flujo de RSVP tipo "reserva de suite".

---

## Patrones que se repiten

Conteo sobre los ~52 sitios con ficha (ganadores + nominees destacados). "Sitios" = en cuántos está documentado el patrón con evidencia (case study, Awwwards o lectura en vivo); el número real seguramente es mayor porque varias fichas quedaron parciales.

1. **GSAP como columna vertebral del movimiento (timelines, ScrollTrigger, SplitText, CustomEase, MotionPath)** — 14 sitios: Aether 1, The Spark, Noomo Labs, Igloo Inc, Immersive Garden, DICH, Synthetic Theatre, Phantom.Land, Aurel's Grand Theater, Ribbit, The Blue Desert, Noomo Beat, Jesko Jets (vía Webflow), Dropbox (JS custom). Phantom lo resume: "un solo framework de animación para DOM y WebGL".
2. **Escena Three.js/WebGL como protagonista (no como adorno)** — 14 sitios: Aether 1, Noomo Labs, Igloo, Immersive Garden, FOLLOW.ART, Bruno's Portfolio (WebGPU+TSL), The Blue Desert, Noomo Beat, Phantom.Land, Aurel's, Madar, Into the Amazon, The Spark (cables.gl), Renaissance Edition.
3. **Pipeline Blender → animación/cámara horneada → web** — 7 sitios: Noomo Labs (cámara y trayectoria de la medusa horneadas), Aether 1 (.glb con AnimationMixer), Bruno's (nombres de objetos definen comportamiento), Immersive Garden, Aurel's, Igloo (Houdini/Blender), Noomo Beat (Clo3D).
4. **Scroll "con capítulos": anclas suaves, rangos por escena, snap guiado** — 7 sitios: Aether 1 (7 anclas, 200 keyframes entre cada una), The Spark (cada escena posee su tramo de scroll), Kaizen (4 capítulos), Madar (capítulos-póster unidos por una línea), Into the Amazon (secciones temáticas), The Blue Desert (escenas con cámara continua), Apple (secciones pinneadas).
5. **Secuencia de cuadros controlada por scroll (PNG/WebP/JPG, start/end frame) en lugar de WebGL** — 5 sitios: iMac, Mac mini, iPhone 17 Pro (patrón Apple), Ribbit (descartó WebGL por suavidad en Safari y usa PNG por cuadro), Renaissance Edition (Theatre.js para secuenciar).
6. **Preloader que hace triple función: cargar, fijar mood y pedir el gesto para el audio** — 6 sitios: DICH (botón Enter a los 5.25 s), AW Portfolio (intro de carga = inicio del hero), Jesko Jets (preloader destacado), Synthetic Theatre (emblema line-art que hace morph), Dropbox (intro narrativa), The Spark (precarga de la primera escena + loaders entre capítulos).
7. **Audio ambiental por capas y reactivo** — 9 sitios: Aether 1 (una banda de frecuencia controla partículas; low-pass en hover), The Spark (capas por altitud, pasos según velocidad de scroll), Igloo (SFX sincronizados a partículas), Noomo Beat (escena reacciona al ritmo), Bruno's (espacializado), The Blue Desert (Howler.js, voz + música + SFX), Kaizen (voz guía), Noomo Labs, Song Psychic (música mística durante el ritual).
8. **Cursor con personalidad: estelas, fluido, repulsión, personaje que te sigue** — 8 sitios: Aether 1 (sim de fluido a 7.5 % de resolución), DICH (estelas Unicorn Studio en 3 densidades + HUD X/Y + monstruo que sigue al cursor), Phantom.Land (grilla que se mueve en contra + inercia), OddCommon (logo reacciona al cursor), FOLLOW.ART (hover de pincelada), Ribbit (personajes salen al hover del botón), Noomo Labs (bolas 3D), AW Portfolio (hover de contacto).
9. **Texto que se arma: scramble, tecleo, SDF, morph** — 7 sitios: Igloo (scramble por offset de textura SDF), DICH (scramble en indicador de sección; "DICH" dibujado con líneas en canvas), The Spark (tecleo tipo feed en vivo), Synthetic Theatre (text animation + emblema morph), Ribbit (text reveals GSAP), Affinity (morph de logo), YOU=US (text reveal en tarjetas).
10. **Partículas que forman figuras (logos, caras, monogramas)** — 3 sitios muy citados: Igloo (partículas que forman cada logo y brillan según velocidad), Phantom.Land (78,400 partículas por cara desde foto + depth map), Aether 1 (flow field GPGPU).
11. **Materiales de vidrio/hielo/refracción como firma de lujo tech** — 3 sitios: Aether 1 (matcap de vidrio + Fresnel), Noomo Labs (3 variantes de vidrio, se desactivan las no visibles), Igloo (hielo procedural).
12. **Física real (Cannon-es) para juguetear** — 3 sitios: Noomo Labs (esfera que estalla; fragmentos distintos en cada visita), Aurel's (150 ítems físicos), Bruno's (conducir/chocar).
13. **Personalización que persiste en sesión / customizador** — 7 sitios: Noomo Labs (color de la medusa persiste y subió el tiempo de visita a ~2 min), Noomo Beat (paleta + portada de álbum), iMac (selector de color que re-tiñe la escena), Dropbox (chips de color, widget de fuente variable, tiles redimensionables), Ottografie (fondo con niveles de contraste), Bézier (type tester), Bruno's (skins por logros).
14. **Transiciones con máscara orgánica o textural (pincelada, escarcha, arena, píxeles)** — 5 sitios: Renaissance Edition (borde de pincelada), Igloo (frost + aberración cromática + displacement), Synthetic Theatre (pixel-block wipes, glitch tiles), The Blue Desert (textura de arena), FOLLOW.ART (pinceladas).
15. **Easter eggs y capas ocultas que premian la exploración** — 6 sitios: Renaissance (llave flotante → graffiti; gorro al precio del año de nacimiento de Da Vinci), Immersive Garden (sección Backstage), Aurel's (misterios que desbloquean páginas), Into the Amazon (scroll en loop infinito del ciclo del agua), Bruno's (altar con "giro"), Lady Gaga ("easter eggs" para fans).
16. **Presets automáticos de calidad para móvil (degradar sin que se note)** — 7 sitios: Bruno's (sin blur de agua ni DOF, shadow map menor), Noomo Labs (vidrio y física reducidos: "casi invisible"), Madar (escala efectos según hardware), Aether 1 (60 fps en iPhone SE 2020), The Blue Desert (doble optimización), Renaissance (compresión de texturas: 60 fps móvil, 70 % del tráfico), The Spark (móvil "gateado": lección de lo que NO hacer en una invitación).
17. **Compresión agresiva de assets (DRACO, KTX2/ETC1S/UASTC, AVIF, WebP 256px)** — 6 sitios: Bruno's, Noomo Beat (KTX −60 %), Immersive Garden (KTX + channel packing), DICH (AVIF), Phantom.Land (WebP <15 KB por cara), Igloo (exportadores propios, compilación de shaders en segundo plano).
18. **Scroll horizontal "de galería"** — 5 sitios: OddCommon, Foam Talent ("imita las paredes de la exposición"), Synthetic Theatre (tiras de película), Into the Amazon (movimientos laterales), Ribbit (tira cómica inclinada).
19. **Formato "historias"/tarjetas verticales con tap o paso a paso** — 4 sitios: 10 Years of Wrapped, Song Psychic (categoría → pregunta → ritual → resultado → compartir), YOU=US (quiz con paneles apilados), Ottografie móvil ("tap para siguiente").
20. **Webflow + código custom gana Webbys** — 6 sitios: Aether 1 (front), The Spark, DICH, Jesko Jets, Dropbox Brand ("al límite de caracteres de código custom"), Affinity (Canva Sites). No hace falta un framework propio para competir.
21. **Rive / Lottie para micro-animación de UI** — 5 sitios: Dropbox (Rive State Machine), Shopify Editions (Rive), DICH (Lottie preloader), Ribbit (Lottie íconos), Spotify Wrapped (Lottie-first para lo genérico, nativo para lo personalizado).
22. **Un solo elemento de UI que cambia de función** — 2 sitios pero muy premiados: Ottografie (menú → lupa → pista), Google Store (píldora flotante con menú al tocar).
23. **Arco narrativo con cambio de "modo" visual** — 3 sitios: The Spark (frío → cálido; tipografía máquina → humana), Dropbox (transición claro↔oscuro sincronizada con la dilatación del ojo), The Blue Desert (desierto que se vuelve azul al tocarlo).
24. **Video-first con streaming adaptativo (HLS/Mux)** — 4 sitios: Lady Gaga ("el video es casi parte de la UI"), Ribbit (Mux HLS), Apple (.m3u8), Shopify (video).
25. **Interfaz hecha de objetos 3D (sin HTML)** — 3 sitios: Bruno's (clics, scroll, teclado, gamepad en 3D), Immersive Garden (numerales romanos en bajorrelieve como anclas), Noomo Labs (bolas que revelan el logo).

## Top 15 para invitaciones

Orden por utilidad directa para una invitación de boda/XV cinematográfica (invitación personal + página del evento + álbum + menú de personalización).

1. **DICH™ Fashion (BL/S®)** → **Apertura de la invitación.** Copiar el preloader de 5 s con timeline GSAP (overlay 0.25 s → líneas de entrada 1.25 s tras 1 s → botón "Entrar" a los 5.25 s) que a la vez desbloquea la música (gesto de usuario obligatorio para audio). Paleta pastel cálida con degradados y "polvo" para XV. Indicador de sección con scramble para "Ceremonia / Recepción / Fiesta".
2. **The Renaissance Edition (Shopify)** → **Página del evento.** Fotos de la pareja tratadas como "cuadros" con parallax por capas (3 planos: fondo, pareja, primer plano), **transición de pincelada** entre capítulos (máscara con textura de brocha animada por clip-path o canvas), easter egg de la llave flotante que abre un mensaje secreto de los novios. Usar Theatre.js para que Marcus "dirija" el timing como en un editor de video.
3. **Song Psychic (Spotify)** → **RSVP.** El ritual **press-and-hold**: "mantén el dedo para confirmar tu asistencia" con remolino de color (shader simple o CSS conic-gradient animado) y música de la pareja; al soltar, tarjeta de confirmación compartible a Stories. Es teatro barato (pointerdown + timer) y nadie lo olvida.
4. **10 Years of Wrapped (Spotify)** → **Invitación móvil y "Wrapped de la boda" en el álbum.** Formato de tarjetas verticales con tap (nombres → fecha con cuenta regresiva → lugar → dress code → RSVP). Técnica: Lottie para animaciones genéricas de marca + JS/canvas para lo personalizado (nombres, números). Post-evento: "173 fotos, canción más bailada, invitado más fotografiado".
5. **Phantom.Land (Phantom)** → **Apertura.** Rostros de los novios como nube de ~78k partículas construida con foto + mapa de profundidad (dos WebP de 256 px, <15 KB cada uno; el depth map se genera con IA), curl noise para que "respire", rotación con el mouse/giroscopio y morph de 1.6 s de un rostro al otro con ruido que alcanza su pico a la mitad.
6. **Ribbit (Nyance)** → **Programa del día y personajes.** Personajes ilustrados (caricatura de los novios) que "empujan" los textos a su lugar, hechos con **secuencia PNG/WebP controlada por scroll** (Ribbit descartó WebGL por suavidad en Safari: lección directa para iPhone). "Libro que se abre con el scroll" (transforms CSS + GSAP anclado al scroll) para el itinerario. Personajes que se asoman sólo al hover del botón RSVP.
7. **Noomo Labs + Noomo Beat (Noomo Agency)** → **Menú de personalización.** Quiz de 5 preguntas (estilo, mood, tempo de la canción, tema, color) que va **iluminando la escena** conforme se responde; el customizador (color del vidrio/acento) persiste en sesión; la escena reacciona al ritmo de la canción elegida. Esfera de vidrio que estalla con física como apertura alternativa.
8. **Dropbox Brand Guidelines (Daybreak Studio)** → **Editor de la plataforma.** Chips de color con easing no lineal y grilla anti-colisión, widget de tipografía variable con sliders, tiles de imagen redimensionables, y el principio "ritmo: picos y pausas, no todo tiene que moverse". Rive + Webflow demuestra que no hace falta WebGL para ganar UX y Mobile.
9. **Aether 1 (OFF+BRAND)** → **Página del evento.** Scroll con **anclas suaves** (7 puntos de interés, interpolación de 200 keyframes) para que cada sección "aterrice" sola; **filtro low-pass en la música al hacer hover** sobre botones (sensación de intimidad); estela de fluido en el cursor renderizada a 7.5 % de resolución; Lenis con `syncTouch` en móvil.
10. **Foam Talent (Build in Amsterdam)** → **Álbum compartido.** Paredes de galería con **scroll horizontal**, fotos **nunca recortadas** (ancho/alto completo de pantalla), **portada aleatoria** distinta en cada visita, contador de visitantes y reacciones con emoji en vivo (hook que consulta un endpoint cada 10 s). Framer Motion para transiciones interpoladas.
11. **Ottografie (Exo Ape)** → **Álbum y navegación móvil.** Un único control flotante que cambia de función (menú → lupa sobre la foto → "siguiente"), **"tap para siguiente"** en móvil como en redes sociales, selector de fondo (claro/oscuro/contraste) para ver las fotos. Filosofía: "el carácter digital y el toque humano son el lujo definitivo".
12. **Synthetic Theatre (Daniele Buffa / Unna)** → **"Nuestra historia".** Tira de película horizontal con pistas de progreso, **wipes de bloques de píxeles** entre capítulos (grilla de divs + GSAP stagger), loader con **monograma en line-art que hace morph** hacia los nombres. Paleta casi negro / oliva / ciruela / ámbar para bodas nocturnas. Todo con GSAP, sin WebGL: ligero para móvil.
13. **The Spark (The Digital Panda)** → **Invitación narrativa.** Arco de color (frío → cálido) y **cambio de tipografía** (neutra/máquina → serif humana) a medida que avanza la historia de la pareja; texto que se teclea como feed en vivo para la cuenta regresiva; audio ambiental por capítulo cuyo volumen depende de la **velocidad** del scroll. Precargar la primera escena; loaders breves entre capítulos.
14. **Igloo Inc (Bureaux/Abeto)** → **Apertura y transiciones.** Partículas que se reorganizan para formar el **monograma** (brillo según velocidad), transición "escarcha + aberración cromática + displacement" entre secciones (plano full-screen + shader simple), text scramble para revelar fecha y nombres.
15. **Immersive Garden** → **Portada de lujo.** Monograma/iniciales en **bajorrelieve 3D** (normal map sobre un plano + luz que sigue el cursor o el giroscopio) en monocromo, y numerales romanos escultóricos como anclas de sección (I Ceremonia · II Recepción · III Fiesta).

Menciones extra que vale la pena robar: **Boteti River (NatGeo)**: una sola foto panorámica del venue recorrida con el scroll mientras el cielo pasa de día a noche. **Aurel's Grand Theater**: boleto que se rasga (partículas CSS) como gesto de RSVP y cámara con MotionPath entrando al salón. **Bruno's Portfolio**: "Whispers" (mensajes de invitados flotando en la escena con su nombre) y clima/hora sincronizados con el mundo real. **Jesko Jets**: prueba de que Webflow + preloader + tipografía gigante + paleta chocolate/crema gana Best Home Page. **Madar**: capítulos-póster unidos por una línea luminosa que la cámara recorre, y degradación automática por hardware.

## Paletas y tipografía vistas

**Paletas recurrentes en los ganadores de aspecto lujoso/emocional** (hex tomados de Awwwards o de los case studies; cuando el sitio no lo publica, se describe):

- **Chocolate oscuro + crema**: Jesko Jets (#312726 / #FFF8ED). Lujo sobrio; perfecta para boda clásica.
- **Marfil cálido + negro cálido**: Ottografie (#F5F0EB / #181716). Fotografía protagonista; la pareja de colores más "editorial de moda".
- **Marfil + verde-negro oliva**: The Renaissance Edition (#F7F7EE / #292919). Óleo renacentista; funciona con fotos tratadas como pintura.
- **Crema + azul profundo**: Kaizen (#EFEAD7 / #003C74). Poético, "boda elegante de noche".
- **Monocromo negro + gris claro**: Immersive Garden (#000000 / #c2c2c2). Escultórico, bajorrelieve; minimalismo de lujo.
- **Navy profundo + azul eléctrico**: Aether 1 (#001a35 / #2274ca). Tech-lujo con vidrio y partículas.
- **Gris hielo + pizarra**: Igloo Inc (#b6bac5 / #383e4e). Frío, cristalino; boda de invierno.
- **Pastel amarillo + durazno con degradados y "polvo"**: DICH (#FFFF82 / #FFDFC4), cada sección con su temperatura; XV años y bodas de día.
- **Casi negro / oliva / ciruela + ámbar de película**: Synthetic Theatre. Retro-cine; bodas nocturnas con mood vintage.
- **Negro + marrón**: YOU=US (Locomotive). Íntimo, comunidad.
- **Arena + azul**: The Blue Desert (Adoratorio). Cálido y suave; bodas de playa/desierto.
- **Teal #3ea094 como acento**: Elimar/Van Gogh y OddCommon (mismo estudio). Un verde-azul que combina con oro y marfil.
- **Negro + naranja**: FOLLOW.ART (#000000 / #F4793A) y **rojo intenso + negro rojizo**: AW Portfolio (#f40c3f / #160000). Acentos fuertes sobre oscuro para marcas con carácter; útil para "save the date" atrevidos.
- **Carbón / grafito / masilla / papel + un golpe de lima**: Affinity (Canva). Neutros cálidos con un acento inesperado: receta moderna para papelería digital.
- **Blanco + colores de producto como sistema**: Apple (iMac: siete colores que re-tiñen la escena). Modelo para que la paleta de la invitación se elija en un selector.

**Tipografía recurrente** (los sitios de Awwwards casi nunca publican las fuentes; esto es lo documentado):

- **Serif con personalidad para lo emocional**: Affinity serif (adaptación de _Swear_ de Ohno; "ligera y pequeña es súper precisa y premium"), _Ayer_ en YOU=US, y la "tipografía más humana" que reemplaza a la de máquina en The Spark. Regla de Vide Infra: "donde el tipo expresivo compitió con la legibilidad, ganó la legibilidad".
- **Combinación grotesca + serif + extendida**: YOU=US usa _TWK Everett_ (grotesca) + _Ayer_ (serif) + _PP Monument Extended_ (display ancha). Tres voces: cuerpo, emoción, titular.
- **Mono/pixel como contrapunto narrativo o "técnico"**: _VT323_ (pixel mono) en The Spark; letras pixel gruesas + leyendas monoespaciadas diminutas en Synthetic Theatre; _T-12_ con ligaduras numéricas en DICH. Útil para cuenta regresiva, coordenadas, hora y fecha.
- **Titular de una sola palabra gigante + remate en negritas**: Apple ("Brilliant.", "Little do-it-all.", "Looks small. Lives large.") y Jesko Jets ("Huge Type"). En invitaciones: "Sí." / "Nos casamos." / "Ven."
- **Fuentes variables animadas**: Bézier (ejes en vivo en el type tester) y Dropbox (widget con sliders). Animar peso/anchura de hairline a bold al revelar los nombres es elegante y 100 % CSS.
- **Tipografía como gráfico principal, repetida y remodelada**: Spotify Wrapped con _Spotify Mix_ bespoke; Igloo renderiza el texto en WebGL por SDF para poder hacer scramble barato.
- **Tipografía escultórica**: numerales romanos en bajorrelieve 3D (Immersive Garden); UI entera hecha de modelos 3D (Bruno's).
