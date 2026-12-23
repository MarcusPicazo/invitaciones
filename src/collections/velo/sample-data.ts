import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Velo: personas y lugares inventados, en español e inglés.
 * Llenan todas las secciones que la colección sabe pintar; lo que no aparezca
 * aquí no se prueba.
 *
 * La portada es un espacio obligatorio: la muestra lo llena con una ilustración
 * propia (un SVG en línea, nunca una foto real) que la pieza etiqueta como
 * "Imagen de muestra".
 */

/** SVG como dirección `data:`: solo se escapa lo que rompe una URL. */
const svgUri = (svg: string) =>
  `data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ')}`;

/** Portada de muestra: dos figuras bajo un arco, con el velo al viento. */
const SAMPLE_COVER = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e3c6"/><stop offset=".62" stop-color="#f7efe1"/><stop offset="1" stop-color="#e9dcc4"/></linearGradient>
<linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".92"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs>
<rect width="400" height="500" fill="#e6d8be"/>
<path d="M44 500V214a156 156 0 0 1 312 0v286z" fill="url(#s)"/>
<circle cx="214" cy="212" r="64" fill="#c9a96e" opacity=".8"/>
<path d="M44 372c52-30 96-34 148-14s104 14 164-18v160H44z" fill="#b9a680" opacity=".55"/>
<path d="M44 414c70-26 130-22 186-6s86 10 126-8v100H44z" fill="#8c7a5b" opacity=".5"/>
<path d="M150 500c2-64 10-112 22-150l14-4 16 4c14 40 24 88 28 150z" fill="#fbf7ef"/>
<circle cx="186" cy="328" r="14" fill="#3a332b"/>
<path d="M224 500l4-142c0-12 8-20 18-20s18 8 18 20l6 142z" fill="#1c1a17"/>
<circle cx="246" cy="318" r="14" fill="#3a332b"/>
<path d="M186 316c40-46 96-58 150-36 8 54-22 108-84 142-10-48-30-84-66-106z" fill="url(#v)"/>
<path d="M186 316c46-30 98-36 150-36M190 322c44-8 96 0 134 28" fill="none" stroke="#fff" stroke-opacity=".7"/>
<path d="M44 500V214a156 156 0 0 1 312 0v286" fill="none" stroke="#1c1a17" stroke-opacity=".28"/>
</svg>`);

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Inés & Julián', en: 'Inés & Julián' },
    date: '2027-05-22',
    time: '16:30',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'Valle de Almendros, Sierra Clara', en: 'Valle de Almendros, Sierra Clara' },
    protagonists: [
      { name: 'Inés', lastName: 'Robledo Paz' },
      { name: 'Julián', lastName: 'Arce Montiel' },
    ],
    parents: [
      { name: 'Marta Paz', role: { es: 'Madre de la novia', en: 'Mother of the bride' } },
      { name: 'Óscar Robledo', role: { es: 'Padre de la novia', en: 'Father of the bride' } },
      { name: 'Lucía Montiel', role: { es: 'Madre del novio', en: 'Mother of the groom' } },
      { name: 'Andrés Arce', role: { es: 'Padre del novio', en: 'Father of the groom' } },
    ],
    venues: [
      {
        id: 'capilla',
        kind: 'religious',
        name: 'Capilla de la Luz Clara',
        address: 'Camino de los Almendros 14, Valle de Almendros',
        time: '16:30',
        mapUrl: mapSearch('Capilla de la Luz Clara, Valle de Almendros'),
        note: {
          es: 'Llega veinte minutos antes: la luz de la tarde entra por el vitral.',
          en: 'Arrive twenty minutes early: the afternoon light comes in through the stained glass.',
        },
      },
      {
        id: 'casa',
        kind: 'reception',
        name: 'Casa Lino Blanco',
        address: 'Vereda del Molino s/n, Valle de Almendros',
        time: '18:30',
        mapUrl: mapSearch('Casa Lino Blanco, Valle de Almendros'),
        note: {
          es: 'Cena en el huerto y baile bajo los almendros.',
          en: 'Dinner in the orchard and dancing under the almond trees.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: 'We’re getting married' },
      message: {
        es: 'Hay días que merecen mirarse despacio. Queremos que estés en el nuestro, cerca, cuando se levante el velo.',
        en: 'Some days deserve to be looked at slowly. We want you in ours, close by, when the veil lifts.',
      },
    },
    site: {
      intro: {
        es: 'Aquí está todo lo que necesitas para acompañarnos: horarios, lugares y algunos consejos.',
        en: 'Here is everything you need to join us: times, places and a few tips.',
      },
    },
    sections: {
      countdown: { enabled: true },
      venues: {
        note: {
          es: 'Entre la capilla y la casa hay diez minutos en coche. Habrá transporte de ida y vuelta.',
          en: 'The chapel and the house are ten minutes apart by car. A shuttle will run both ways.',
        },
      },
      story: {
        enabled: true,
        intro: {
          es: 'Tres cuadros de una historia que apenas empieza.',
          en: 'Three frames of a story that is only beginning.',
        },
        milestones: [
          {
            label: '2019',
            title: { es: 'Una mesa compartida', en: 'A shared table' },
            text: {
              es: 'Nos sentaron juntos en la boda de unos amigos. Hablamos hasta que apagaron las luces.',
              en: 'We were seated together at a friend’s wedding. We talked until they turned off the lights.',
            },
          },
          {
            label: '2022',
            title: { es: 'La casa de la colina', en: 'The house on the hill' },
            text: {
              es: 'Pintamos las paredes de blanco, plantamos un almendro y aprendimos a hacer pan.',
              en: 'We painted the walls white, planted an almond tree and learned to bake bread.',
            },
          },
          {
            label: '2026',
            title: { es: 'La pregunta', en: 'The question' },
            text: {
              es: 'Fue una tarde cualquiera, con las manos llenas de harina. Dijo que sí antes de terminar la frase.',
              en: 'It was an ordinary afternoon, hands covered in flour. The answer was yes before the sentence ended.',
            },
          },
        ],
      },
      schedule: {
        enabled: true,
        items: [
          {
            time: '16:30',
            title: { es: 'Ceremonia', en: 'Ceremony' },
            detail: { es: 'En la capilla, puntual.', en: 'At the chapel, right on time.' },
            venueId: 'capilla',
          },
          {
            time: '18:30',
            title: { es: 'Brindis en el huerto', en: 'Toast in the orchard' },
            venueId: 'casa',
          },
          {
            time: '20:00',
            title: { es: 'Cena', en: 'Dinner' },
            detail: {
              es: 'Mesa larga, a la luz de las velas.',
              en: 'One long table, by candlelight.',
            },
          },
          { time: '21:30', title: { es: 'Primer baile', en: 'First dance' }, highlight: true },
          {
            time: '23:30',
            title: { es: 'Algo dulce', en: 'Something sweet' },
            detail: { es: 'No vamos a contar más.', en: 'We won’t say more.' },
            secret: true,
          },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal de jardín', en: 'Garden formal' },
        detail: {
          es: 'La cena es sobre pasto: tacón ancho o zapato cómodo. Por la noche refresca.',
          en: 'Dinner is on the lawn: block heels or comfortable shoes. Evenings get cool.',
        },
        suggestions: [
          { es: 'Lino, seda y tonos claros', en: 'Linen, silk and light tones' },
          { es: 'Un chal para la noche', en: 'A wrap for the evening' },
        ],
        recommendedColors: [
          { hex: '#C9A96E', name: { es: 'Champaña', en: 'Champagne' } },
          { hex: '#B7C2A8', name: { es: 'Salvia', en: 'Sage' } },
          { hex: '#D9B8A6', name: { es: 'Rubor', en: 'Blush' } },
        ],
        avoidColors: [{ hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } }],
      },
      lodging: {
        enabled: true,
        intro: {
          es: 'Apartamos habitaciones con tarifa especial hasta un mes antes.',
          en: 'We are holding rooms at a special rate until one month before.',
        },
        items: [
          {
            name: 'Posada del Almendro',
            detail: { es: 'A cinco minutos de la capilla.', en: 'Five minutes from the chapel.' },
            code: 'INESYJULIAN',
            url: 'https://posada-del-almendro.example.com/reservas',
          },
          {
            name: 'Hostal Sierra Clara',
            detail: {
              es: 'Sencillo y tranquilo, con desayuno.',
              en: 'Simple and quiet, breakfast included.',
            },
            url: 'https://hostal-sierra-clara.example.com',
          },
        ],
      },
      gifts: {
        enabled: true,
        intro: {
          es: 'Su compañía es el regalo. Si quieren tener un detalle, aquí hay dos ideas.',
          en: 'Your company is the gift. If you would like to give something, here are two ideas.',
        },
        items: [
          {
            kind: 'registry',
            title: { es: 'Mesa de regalos', en: 'Gift registry' },
            detail: {
              es: 'Cosas para la casa de la colina.',
              en: 'Things for the house on the hill.',
            },
            url: 'https://regalos.example.com/ines-y-julian',
          },
          {
            kind: 'cash',
            title: { es: 'Luna de miel', en: 'Honeymoon fund' },
            detail: {
              es: 'Habrá un sobre en la recepción.',
              en: 'There will be an envelope at the reception.',
            },
          },
        ],
      },
      notes: {
        enabled: true,
        items: [
          {
            title: { es: '¿Puedo llevar niños?', en: 'Can I bring children?' },
            text: {
              es: 'Los queremos mucho, pero esta noche es solo para adultos.',
              en: 'We love them dearly, but this evening is for adults only.',
            },
          },
          {
            title: { es: '¿Hay estacionamiento?', en: 'Is there parking?' },
            text: {
              es: 'Sí, en la casa. También habrá transporte desde la posada.',
              en: 'Yes, at the house. A shuttle will also run from the inn.',
            },
          },
        ],
      },
      closing: {
        enabled: true,
        message: {
          es: 'Gracias por ser parte de esta historia. Lo demás lo ponemos nosotros.',
          en: 'Thank you for being part of this story. We will take care of the rest.',
        },
        signature: { es: 'Inés y Julián', en: 'Inés and Julián' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-04-22' },
    appearance: {
      palette: 'marfil-champana',
      fontPair: 'editorial',
      intro: 'velo',
      media: {
        cover: [
          {
            kind: 'image',
            src: SAMPLE_COVER,
            width: 400,
            height: 500,
            focal: { x: 0.52, y: 0.62 },
          },
        ],
      },
    },
  },
  guests: [
    {
      id: 'familia-navarro',
      name: 'Familia Navarro',
      passes: 4,
      note: {
        es: 'Los esperamos con los brazos abiertos.',
        en: 'We are waiting for you with open arms.',
      },
    },
    { id: 'tia-carmen', name: 'Tía Carmen', passes: 1 },
    { id: 'the-harlows', name: 'The Harlows', passes: 2, locale: 'en' },
    { id: 'olivia', name: 'Olivia', passes: 1, locale: 'en' },
  ],
};
