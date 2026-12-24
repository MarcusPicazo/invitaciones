import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Piedra: una boda en un claustro inventado, con personas y
 * lugares ficticios, en español e inglés. Llenan todas las secciones que la
 * colección sabe pintar; lo que no aparezca aquí no se prueba.
 *
 * Los dos espacios de medios (el lugar y la galería) son opcionales y aquí van
 * vacíos a propósito: la colección pinta en ellos sus propios arcos.
 */

const map = (place: string) => `https://maps.example.com/${place}`;

export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Inés & Bruno', en: 'Inés & Bruno' },
    date: '2027-10-16',
    time: '17:00',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: {
      es: 'Claustro de Piedralumbre, Valle del Sillar',
      en: 'Piedralumbre Cloister, Valle del Sillar',
    },
    protagonists: [
      { name: 'Inés', lastName: 'Arizmendi Luna' },
      { name: 'Bruno', lastName: 'Cantoral Vega' },
    ],
    parents: [
      { name: 'Marta Luna', role: { es: 'Madre de la novia', en: 'Mother of the bride' } },
      { name: 'Joaquín Arizmendi', role: { es: 'Padre de la novia', en: 'Father of the bride' } },
      { name: 'Regina Vega', role: { es: 'Madre del novio', en: 'Mother of the groom' } },
      { name: 'Octavio Cantoral', role: { es: 'Padre del novio', en: 'Father of the groom' } },
    ],
    venues: [
      {
        id: 'capilla',
        kind: 'religious',
        name: 'Capilla del Claustro',
        address: 'Calzada de los Canteros 12, Valle del Sillar',
        time: '17:00',
        mapUrl: map('capilla-del-claustro'),
        note: {
          es: 'Se entra por el arco mayor. La luz de la tarde cruza la nave justo a las cinco.',
          en: 'Enter through the great arch. The afternoon light crosses the nave right at five.',
        },
      },
      {
        id: 'patio',
        kind: 'reception',
        name: 'Patio de los Tres Arcos',
        address: 'Claustro de Piedralumbre, ala oriente',
        time: '19:00',
        mapUrl: map('patio-de-los-tres-arcos'),
        note: {
          es: 'Al salir de la capilla, cruzando la arcada. Cena y baile bajo las bóvedas.',
          en: 'Just outside the chapel, across the arcade. Dinner and dancing beneath the vaults.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: 'We are getting married' },
      message: {
        es: 'Hay lugares que guardan la luz de otras tardes. Elegimos uno de piedra para sumarle la nuestra, y queremos que estés ahí cuando entre por el arco.',
        en: 'Some places keep the light of other afternoons. We chose one made of stone to add our own, and we want you there when it comes through the arch.',
      },
    },
    site: {
      intro: {
        es: 'Aquí está todo para acompañarnos: el camino al altar, los horarios y dónde quedarte.',
        en: 'Here is everything you need to join us: the walk to the altar, the schedule and where to stay.',
      },
    },
    sections: {
      countdown: { enabled: true },
      venues: {
        note: {
          es: 'Todo ocurre dentro del mismo claustro: de la capilla al patio se llega caminando.',
          en: 'Everything happens inside the same cloister: the chapel and the courtyard are steps apart.',
        },
      },
      schedule: {
        enabled: true,
        items: [
          {
            time: '17:00',
            title: { es: 'Ceremonia', en: 'Ceremony' },
            detail: { es: 'Puntual: la luz no espera.', en: 'On time: the light will not wait.' },
            venueId: 'capilla',
          },
          {
            time: '18:15',
            title: { es: 'Brindis en la arcada', en: 'Toast in the arcade' },
          },
          {
            time: '19:30',
            title: { es: 'Cena', en: 'Dinner' },
            detail: { es: 'Mesas largas bajo las bóvedas.', en: 'Long tables beneath the vaults.' },
            venueId: 'patio',
          },
          { time: '21:00', title: { es: 'Primer baile', en: 'First dance' }, highlight: true },
          {
            time: '23:30',
            title: { es: 'Algo en el campanario', en: 'Something in the bell tower' },
            detail: { es: 'Miren hacia arriba.', en: 'Look up.' },
            secret: true,
          },
        ],
      },
      story: {
        enabled: true,
        intro: {
          es: 'Tres piedras de una historia que apenas se empieza a construir.',
          en: 'Three stones of a story that has only begun to be built.',
        },
        milestones: [
          {
            label: '2019',
            title: { es: 'Una visita guiada', en: 'A guided tour' },
            text: {
              es: 'Nos conocimos en el recorrido de un museo. Ninguno de los dos escuchó al guía.',
              en: 'We met on a museum tour. Neither of us heard a word the guide said.',
            },
          },
          {
            label: '2022',
            title: { es: 'El claustro', en: 'The cloister' },
            text: {
              es: 'Entramos a Piedralumbre huyendo de la lluvia. Nos quedamos hasta que cerraron.',
              en: 'We walked into Piedralumbre to get out of the rain. We stayed until closing.',
            },
          },
          {
            label: '2026',
            title: { es: 'La pregunta', en: 'The question' },
            text: {
              es: 'Fue bajo el tercer arco, con la luz de las cinco. La respuesta tuvo eco.',
              en: 'It was beneath the third arch, in the five o’clock light. The answer echoed.',
            },
          },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Etiqueta', en: 'Black tie' },
        detail: {
          es: 'Tonos piedra, cobre y negro. El piso es de cantera: mejor tacón ancho.',
          en: 'Stone, copper and black tones. The floor is cut stone: block heels are best.',
        },
        suggestions: [
          { es: 'Vestido largo', en: 'Floor-length dress' },
          { es: 'Traje oscuro o esmoquin', en: 'Dark suit or tuxedo' },
          { es: 'Algo para el fresco de la noche', en: 'Something for the evening chill' },
        ],
        recommendedColors: [
          { hex: '#B5704A', name: { es: 'Cobre', en: 'Copper' } },
          { hex: '#8E8A82', name: { es: 'Piedra', en: 'Stone' } },
          { hex: '#1F1D1B', name: { es: 'Negro', en: 'Black' } },
        ],
        avoidColors: [{ hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } }],
      },
      lodging: {
        enabled: true,
        intro: {
          es: 'Apartamos habitaciones con tarifa especial hasta el 16 de septiembre.',
          en: 'We are holding rooms at a special rate until September 16.',
        },
        items: [
          {
            name: 'Posada del Cantero',
            detail: {
              es: 'A dos calles del claustro. Desayuno incluido.',
              en: 'Two blocks from the cloister. Breakfast included.',
            },
            code: 'INESYBRUNO',
            url: 'https://posada-del-cantero.example.com/reservas',
          },
          {
            name: 'Casa Sillar',
            detail: {
              es: 'Pequeña y silenciosa, con patio interior.',
              en: 'Small and quiet, with an inner courtyard.',
            },
            url: 'https://casa-sillar.example.com',
          },
        ],
      },
      gallery: { enabled: true },
      gifts: {
        enabled: true,
        intro: {
          es: 'Que vengas ya es el regalo. Si quieres tener un detalle:',
          en: 'Having you there is already the gift. If you would like to give something:',
        },
        items: [
          {
            kind: 'cash',
            title: { es: 'Luna de miel', en: 'Honeymoon fund' },
            detail: {
              es: 'Vamos a recorrer ruinas, plazas y catedrales. Con guía, esta vez.',
              en: 'We are off to walk through ruins, squares and cathedrals. With a guide, this time.',
            },
            url: 'https://regalos.example.com/ines-y-bruno',
          },
        ],
      },
      notes: {
        enabled: true,
        items: [
          {
            title: { es: '¿Puedo llevar niños?', en: 'Can I bring children?' },
            text: {
              es: 'Esta vez la celebración es solo para adultos. Gracias por entender.',
              en: 'This time the celebration is adults only. Thank you for understanding.',
            },
          },
          {
            title: { es: '¿Hay estacionamiento?', en: 'Is there parking?' },
            text: {
              es: 'Sí, en la explanada del claustro, con servicio de valet desde las 16:00.',
              en: 'Yes, on the cloister esplanade, with valet service from 4:00 PM.',
            },
          },
        ],
      },
      closing: {
        enabled: true,
        message: {
          es: 'Lo que se construye despacio dura más. Gracias por ser parte de nuestros cimientos.',
          en: 'What is built slowly lasts longer. Thank you for being part of our foundations.',
        },
        signature: { es: 'Inés y Bruno', en: 'Inés and Bruno' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-09-16' },
    appearance: {
      palette: 'piedra-cobre',
      fontPair: 'romana',
      intro: 'arco',
    },
  },
  guests: [
    {
      id: 'familia',
      name: 'Familia Robledo Paz',
      passes: 4,
      note: {
        es: 'Les apartamos la mesa junto a la fuente.',
        en: 'We saved you the table by the fountain.',
      },
    },
    { id: 'tia', name: 'Tía Leonor', passes: 1 },
    { id: 'amigos', name: 'Dani & Alex', passes: 2, locale: 'en' },
  ],
};
