import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Marea: una boda de destino en una bahía inventada, con
 * personas y lugares ficticios, en español e inglés. Llenan todas las secciones
 * que la colección sabe pintar (incluida Viaje); lo que no aparezca aquí no se
 * prueba.
 *
 * La portada es un espacio obligatorio: la muestra lo llena con una ilustración
 * propia (un SVG en línea, nunca una foto real) que la pieza etiqueta como
 * "Imagen de muestra". La foto del lugar y la galería quedan vacías a
 * propósito: son opcionales y la colección pinta su panorámica y sus postales.
 */

/** SVG como dirección `data:`: solo se escapa lo que rompe una URL. */
const svgUri = (svg: string) =>
  `data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ')}`;

/** Portada de muestra: dos figuras en la orilla, al atardecer. */
const SAMPLE_COVER = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9b8"/><stop offset=".55" stop-color="#f4b99a"/><stop offset="1" stop-color="#ec9a7e"/></linearGradient>
<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f86a3"/><stop offset="1" stop-color="#2e6f8e"/></linearGradient></defs>
<rect width="400" height="500" fill="url(#s)"/>
<circle cx="252" cy="252" r="58" fill="#fbe9c6"/>
<rect y="286" width="400" height="214" fill="url(#w)"/>
<path d="M176 304h152M206 322h104M150 346h96M262 342h92M190 370h130" stroke="#fbe9c6" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
<path d="M0 404c60-20 120-22 190-6s130 22 210-8v110H0z" fill="#f8f2e8" opacity=".55"/>
<path d="M0 424c70-22 140-18 210-2s120 14 190-10v88H0z" fill="#f0e4d2"/>
<path d="M132 470c2-48 8-80 18-106l12-4 14 4c12 30 18 62 22 106z" fill="#fffaf2"/>
<circle cx="162" cy="344" r="12" fill="#3a2f2a"/>
<path d="M196 470l4-112c0-10 7-17 16-17s16 7 16 17l5 112z" fill="#2a2320"/>
<circle cx="216" cy="332" r="12" fill="#3a2f2a"/>
<path d="M330 500c2-80 8-140 26-196" fill="none" stroke="#2a2320" stroke-width="7" stroke-linecap="round"/>
<path d="M356 304c-28-16-54-10-70 8 26-12 48-10 70-8zm0 0c-12-28-38-40-64-34 26 4 46 14 64 34zm0 0c10-26 26-36 44-38v10c-18 6-32 14-44 28zm0 0c22 0 38 8 44 22-14-12-28-18-44-22zm0 0c-22 4-40 20-46 44 14-22 28-34 46-44z" fill="#2a2320"/>
</svg>`);

const map = (place: string) => `https://maps.example.com/${place}`;

export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Paloma & Tomás', en: 'Paloma & Tomás' },
    date: '2027-03-06',
    time: '17:30',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'Bahía Serena, Costa del Coral', en: 'Bahía Serena, Costa del Coral' },
    protagonists: [
      { name: 'Paloma', lastName: 'Ibarra Solís' },
      { name: 'Tomás', lastName: 'Quiroga Marín' },
    ],
    parents: [
      { name: 'Elena Solís', role: { es: 'Madre de la novia', en: 'Mother of the bride' } },
      { name: 'Rafael Ibarra', role: { es: 'Padre de la novia', en: 'Father of the bride' } },
      { name: 'Aurora Marín', role: { es: 'Madre del novio', en: 'Mother of the groom' } },
      { name: 'Héctor Quiroga', role: { es: 'Padre del novio', en: 'Father of the groom' } },
    ],
    venues: [
      {
        id: 'playa',
        kind: 'civil',
        name: 'Playa del Faro Viejo',
        address: 'Camino de la Caleta s/n, Bahía Serena',
        time: '17:30',
        mapUrl: map('playa-del-faro-viejo'),
        note: {
          es: 'La ceremonia es sobre la arena, con el sol bajando. Habrá un canasto para dejar los zapatos.',
          en: 'The ceremony is on the sand as the sun goes down. There will be a basket for your shoes.',
        },
      },
      {
        id: 'casa',
        kind: 'reception',
        name: 'Casa Caracola',
        address: 'Paseo de las Palmas 8, Bahía Serena',
        time: '19:00',
        mapUrl: map('casa-caracola'),
        note: {
          es: 'A cinco minutos caminando por el muelle. Cena y baile bajo las estrellas.',
          en: 'A five-minute walk along the pier. Dinner and dancing under the stars.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos frente al mar', en: 'We’re getting married by the sea' },
      message: {
        es: 'Elegimos una bahía donde la marea baja despacio y la tarde dura más. Queremos que estés ahí, descalzo, cuando digamos que sí.',
        en: 'We chose a bay where the tide goes out slowly and the afternoon lasts longer. We want you there, barefoot, when we say yes.',
      },
    },
    site: {
      intro: {
        es: 'Aquí está todo para acompañarnos: cómo llegar, dónde dormir y qué meter en la maleta.',
        en: 'Here is everything you need to join us: how to get there, where to sleep and what to pack.',
      },
    },
    sections: {
      countdown: { enabled: true },
      venues: {
        note: {
          es: 'Todo ocurre en la misma bahía: de la playa a la casa se llega caminando.',
          en: 'Everything happens in the same bay: the beach and the house are a short walk apart.',
        },
      },
      travel: {
        enabled: true,
        intro: {
          es: 'Bahía Serena queda lejos de casi todo, y por eso la elegimos. Así se llega sin prisas.',
          en: 'Bahía Serena is far from almost everything, which is why we chose it. Here is how to get there unhurried.',
        },
        items: [
          {
            kind: 'flight',
            title: { es: 'Vuela a Puerto Coral', en: 'Fly into Puerto Coral' },
            text: {
              es: 'Es el aeropuerto más cercano, a 50 minutos de la bahía. Te recomendamos llegar el jueves o el viernes.',
              en: 'It is the closest airport, 50 minutes from the bay. We suggest arriving on Thursday or Friday.',
            },
            list: [
              { es: 'Llegada sugerida: 4 o 5 de marzo', en: 'Suggested arrival: March 4 or 5' },
              { es: 'Regreso sugerido: 7 u 8 de marzo', en: 'Suggested return: March 7 or 8' },
            ],
          },
          {
            kind: 'transfer',
            title: { es: 'Del aeropuerto a la bahía', en: 'From the airport to the bay' },
            text: {
              es: 'Habrá camionetas para nuestros invitados el viernes y el sábado. Avísanos tu vuelo al confirmar.',
              en: 'Shuttles will run for our guests on Friday and Saturday. Tell us your flight when you reply.',
            },
            list: [
              { es: 'Viernes: 12:00, 15:00 y 18:00', en: 'Friday: 12:00, 3:00 and 6:00 PM' },
              { es: 'Sábado: 10:00 y 13:00', en: 'Saturday: 10:00 AM and 1:00 PM' },
            ],
            url: 'https://traslados.example.com/paloma-y-tomas',
          },
          {
            kind: 'weather',
            title: { es: 'Marzo en la costa', en: 'March on the coast' },
            text: {
              es: 'Días de 29 °C y noches de 21 °C, con brisa al atardecer. Casi nunca llueve.',
              en: 'Days around 84 °F and nights around 70 °F, with a breeze at sunset. It almost never rains.',
            },
          },
          {
            kind: 'packing',
            list: [
              { es: 'Sandalias o zapato plano para la arena', en: 'Sandals or flats for the sand' },
              { es: 'Bloqueador y sombrero', en: 'Sunscreen and a hat' },
              {
                es: 'Algo ligero para la brisa de la noche',
                en: 'Something light for the night breeze',
              },
              { es: 'Traje de baño para el domingo', en: 'A swimsuit for Sunday' },
            ],
          },
        ],
      },
      lodging: {
        enabled: true,
        intro: {
          es: 'Apartamos habitaciones con tarifa especial hasta el 6 de febrero.',
          en: 'We are holding rooms at a special rate until February 6.',
        },
        items: [
          {
            name: 'Hotel Bruma Marina',
            detail: {
              es: 'Frente a la playa de la ceremonia. Desayuno incluido.',
              en: 'Right on the ceremony beach. Breakfast included.',
            },
            code: 'PALOMAYTOMAS',
            url: 'https://hotel-bruma-marina.example.com/reservas',
          },
          {
            name: 'Posada Las Gaviotas',
            detail: {
              es: 'Pequeña y tranquila, a diez minutos caminando.',
              en: 'Small and quiet, a ten-minute walk away.',
            },
            url: 'https://posada-las-gaviotas.example.com',
          },
        ],
      },
      schedule: {
        enabled: true,
        items: [
          {
            time: '17:30',
            title: { es: 'Ceremonia en la arena', en: 'Ceremony on the sand' },
            detail: { es: 'Con el sol bajando.', en: 'As the sun goes down.' },
            venueId: 'playa',
          },
          {
            time: '18:30',
            title: { es: 'Brindis en el muelle', en: 'Toast on the pier' },
          },
          {
            time: '19:30',
            title: { es: 'Cena', en: 'Dinner' },
            detail: { es: 'Mesas largas en el jardín.', en: 'Long tables in the garden.' },
            venueId: 'casa',
          },
          { time: '21:00', title: { es: 'Primer baile', en: 'First dance' }, highlight: true },
          {
            time: '23:00',
            title: { es: 'Algo en la orilla', en: 'Something on the shore' },
            detail: { es: 'Trae los pies descalzos.', en: 'Bring your bare feet.' },
            secret: true,
          },
        ],
      },
      story: {
        enabled: true,
        intro: {
          es: 'Tres mareas de una historia que apenas empieza.',
          en: 'Three tides of a story that is only beginning.',
        },
        milestones: [
          {
            label: '2018',
            title: { es: 'Un velero prestado', en: 'A borrowed sailboat' },
            text: {
              es: 'Nos conocimos en la clase de vela de unos amigos. Ninguno de los dos sabía hacer un nudo.',
              en: 'We met at a sailing class our friends dragged us to. Neither of us could tie a knot.',
            },
          },
          {
            label: '2021',
            title: { es: 'La bahía', en: 'The bay' },
            text: {
              es: 'Llegamos a Bahía Serena por error, siguiendo un mapa viejo. Volvimos cada verano.',
              en: 'We reached Bahía Serena by mistake, following an old map. We came back every summer.',
            },
          },
          {
            label: '2026',
            title: { es: 'La pregunta', en: 'The question' },
            text: {
              es: 'Estaba escrita en la arena, justo antes de que subiera la marea. Alcanzó a decir que sí.',
              en: 'It was written in the sand, right before the tide came in. The answer was yes, just in time.',
            },
          },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal de playa', en: 'Beach formal' },
        detail: {
          es: 'Telas ligeras y colores claros. La ceremonia es sobre la arena: mejor zapato plano.',
          en: 'Light fabrics and soft colors. The ceremony is on the sand: flats are best.',
        },
        suggestions: [
          { es: 'Lino y algodón', en: 'Linen and cotton' },
          { es: 'Guayabera o camisa sin corbata', en: 'Guayabera or shirt, no tie' },
          { es: 'Vestido largo y vaporoso', en: 'Long, flowing dress' },
        ],
        recommendedColors: [
          { hex: '#E8846A', name: { es: 'Coral', en: 'Coral' } },
          { hex: '#F0E4D2', name: { es: 'Arena', en: 'Sand' } },
          { hex: '#8FB7C6', name: { es: 'Agua', en: 'Seawater' } },
        ],
        avoidColors: [{ hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } }],
      },
      gallery: { enabled: true },
      gifts: {
        enabled: true,
        intro: {
          es: 'Que cruces medio país para estar con nosotros ya es el regalo. Si quieres tener un detalle:',
          en: 'Crossing half the country to be with us is already the gift. If you would like to give something:',
        },
        items: [
          {
            kind: 'cash',
            title: { es: 'Luna de miel', en: 'Honeymoon fund' },
            detail: {
              es: 'Nos vamos en velero. Esta vez sí sabemos hacer nudos.',
              en: 'We are leaving by sailboat. This time we do know our knots.',
            },
            url: 'https://regalos.example.com/paloma-y-tomas',
          },
        ],
      },
      notes: {
        enabled: true,
        items: [
          {
            title: { es: '¿Puedo llevar niños?', en: 'Can I bring children?' },
            text: {
              es: 'Sí. Habrá niñeras en la casa durante la cena y el baile.',
              en: 'Yes. Sitters will be at the house during dinner and dancing.',
            },
          },
          {
            title: { es: '¿Y si llueve?', en: 'What if it rains?' },
            text: {
              es: 'La ceremonia se mueve a la terraza de Casa Caracola, con la misma vista.',
              en: 'The ceremony moves to the terrace at Casa Caracola, with the same view.',
            },
          },
        ],
      },
      closing: {
        enabled: true,
        message: {
          es: 'La marea borra las huellas, pero no este día. Gracias por venir hasta aquí.',
          en: 'The tide washes footprints away, but not this day. Thank you for coming all this way.',
        },
        signature: { es: 'Paloma y Tomás', en: 'Paloma and Tomás' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-02-06' },
    appearance: {
      palette: 'arena-coral',
      fontPair: 'moderna',
      intro: 'marea',
      media: {
        cover: [{ kind: 'image', src: SAMPLE_COVER, width: 400, height: 500 }],
      },
    },
  },
  guests: [
    {
      id: 'familia',
      name: 'Familia Olmedo Rey',
      passes: 4,
      note: {
        es: 'Les apartamos la habitación con vista al faro.',
        en: 'We saved you the room with the lighthouse view.',
      },
    },
    { id: 'tia', name: 'Tía Carmen', passes: 1 },
    { id: 'amigos', name: 'Nico & Sam', passes: 2, locale: 'en' },
  ],
};
