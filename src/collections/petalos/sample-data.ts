import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Pétalos: personas y lugares inventados, en español e
 * inglés. Llenan todas las secciones que la colección sabe pintar; lo que no
 * aparezca aquí no se prueba.
 *
 * Los espacios de medios son opcionales y la muestra los deja vacíos: así se ve
 * el arte propio de la colección (la flor, las viñetas de la historia y la
 * estela de tarjetas florales).
 */

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Renata & Emilio', en: 'Renata & Emilio' },
    date: '2027-04-17',
    time: '17:00',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'Huerta Los Cerezos, Valle Alba', en: 'Huerta Los Cerezos, Valle Alba' },
    protagonists: [
      { name: 'Renata', lastName: 'Solís Vera' },
      { name: 'Emilio', lastName: 'Cano Ibarra' },
    ],
    parents: [
      { name: 'Elena Vera', role: { es: 'Madre de la novia', en: 'Mother of the bride' } },
      { name: 'Raúl Solís', role: { es: 'Padre de la novia', en: 'Father of the bride' } },
      { name: 'Pilar Ibarra', role: { es: 'Madre del novio', en: 'Mother of the groom' } },
      { name: 'Tomás Cano', role: { es: 'Padre del novio', en: 'Father of the groom' } },
    ],
    venues: [
      {
        id: 'glorieta',
        kind: 'religious',
        name: 'Glorieta de los Cerezos',
        address: 'Camino de la Huerta 8, Valle Alba',
        time: '17:00',
        mapUrl: mapSearch('Glorieta de los Cerezos, Valle Alba'),
        note: {
          es: 'La ceremonia es al aire libre, bajo los árboles en flor.',
          en: 'The ceremony is outdoors, under the trees in bloom.',
        },
      },
      {
        id: 'invernadero',
        kind: 'reception',
        name: 'Invernadero La Primavera',
        address: 'Camino de la Huerta 8, Valle Alba',
        time: '19:00',
        mapUrl: mapSearch('Invernadero La Primavera, Valle Alba'),
        note: {
          es: 'A dos minutos a pie, siguiendo el sendero de faroles.',
          en: 'A two-minute walk along the lantern path.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: 'We’re getting married' },
      message: {
        es: 'Esperamos a la primavera para decirnos que sí. Queremos que estés ahí cuando la huerta entera esté en flor.',
        en: 'We waited for spring to say yes. We want you there when the whole orchard is in bloom.',
      },
    },
    site: {
      intro: {
        es: 'Todo lo que necesitas para acompañarnos: horarios, lugares y algunos consejos.',
        en: 'Everything you need to join us: times, places and a few tips.',
      },
    },
    sections: {
      countdown: { enabled: true },
      venues: {
        note: {
          es: 'Los dos lugares están en la misma huerta. Hay estacionamiento en la entrada.',
          en: 'Both places are in the same orchard. Parking is at the entrance.',
        },
      },
      story: {
        enabled: true,
        intro: {
          es: 'Cuatro primaveras, contadas de prisa.',
          en: 'Four springs, told quickly.',
        },
        milestones: [
          {
            label: '2020',
            title: { es: 'El puesto de flores', en: 'The flower stand' },
            text: {
              es: 'Emilio compraba peonías cada sábado sin saber para quién. Renata atendía el puesto.',
              en: 'Emilio bought peonies every Saturday without knowing who they were for. Renata ran the stand.',
            },
          },
          {
            label: '2022',
            title: { es: 'Un balcón lleno de macetas', en: 'A balcony full of pots' },
            text: {
              es: 'Nos mudamos a un departamento pequeño con un balcón enorme. Se nos murieron tres helechos.',
              en: 'We moved into a small apartment with a huge balcony. Three ferns did not make it.',
            },
          },
          {
            label: '2025',
            title: {
              es: 'La pregunta bajo los cerezos',
              en: 'The question under the cherry trees',
            },
            text: {
              es: 'Caían tantos pétalos que tuvo que repetirla. La respuesta se oyó a la primera.',
              en: 'So many petals were falling that the question had to be asked twice. The answer was heard the first time.',
            },
          },
          {
            label: '2027',
            title: { es: 'El día', en: 'The day' },
            text: {
              es: 'El mismo valle, la misma primavera. Ahora con ustedes.',
              en: 'The same valley, the same spring. Now with you.',
            },
          },
        ],
      },
      schedule: {
        enabled: true,
        items: [
          {
            time: '17:00',
            title: { es: 'Ceremonia', en: 'Ceremony' },
            detail: { es: 'En la glorieta, puntual.', en: 'At the gazebo, right on time.' },
            venueId: 'glorieta',
          },
          {
            time: '18:00',
            title: { es: 'Brindis entre los árboles', en: 'Toast among the trees' },
          },
          {
            time: '19:00',
            title: { es: 'Cena', en: 'Dinner' },
            detail: {
              es: 'Mesas largas dentro del invernadero.',
              en: 'Long tables inside the greenhouse.',
            },
            venueId: 'invernadero',
          },
          { time: '21:00', title: { es: 'Primer baile', en: 'First dance' }, highlight: true },
          {
            time: '23:00',
            title: { es: 'Algo cae del techo', en: 'Something falls from the ceiling' },
            detail: { es: 'No vamos a contar más.', en: 'We won’t say more.' },
            secret: true,
          },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal de primavera', en: 'Spring formal' },
        detail: {
          es: 'La ceremonia es sobre pasto: tacón ancho o zapato cómodo. Al caer el sol refresca.',
          en: 'The ceremony is on the lawn: block heels or comfortable shoes. It gets cool after sunset.',
        },
        suggestions: [
          { es: 'Telas ligeras y tonos pastel', en: 'Light fabrics and pastel tones' },
          { es: 'Un chal para la noche', en: 'A wrap for the evening' },
        ],
        recommendedColors: [
          { hex: '#E8B4A6', name: { es: 'Rubor', en: 'Blush' } },
          { hex: '#C9B8DA', name: { es: 'Lavanda', en: 'Lavender' } },
          { hex: '#B9C4A0', name: { es: 'Salvia', en: 'Sage' } },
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
            name: 'Casa de los Cerezos',
            detail: { es: 'Dentro de la huerta.', en: 'Inside the orchard.' },
            code: 'RENATAYEMILIO',
            url: 'https://casa-de-los-cerezos.example.com/reservas',
          },
          {
            name: 'Posada Valle Alba',
            detail: {
              es: 'En el pueblo, a diez minutos en coche.',
              en: 'In town, ten minutes away by car.',
            },
            url: 'https://posada-valle-alba.example.com',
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
              es: 'Cosas para un balcón que ya no se nos muere.',
              en: 'Things for a balcony that finally stays alive.',
            },
            url: 'https://regalos.example.com/renata-y-emilio',
          },
          {
            kind: 'cash',
            title: { es: 'Luna de miel', en: 'Honeymoon fund' },
            detail: {
              es: 'Habrá un buzón en el invernadero.',
              en: 'There will be a mailbox in the greenhouse.',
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
              es: 'Sí. Habrá un rincón con juegos y alguien que los cuide.',
              en: 'Yes. There will be a play corner and someone to look after them.',
            },
          },
          {
            title: { es: '¿Y si llueve?', en: 'What if it rains?' },
            text: {
              es: 'La ceremonia se mueve al invernadero. Las flores, felices.',
              en: 'The ceremony moves into the greenhouse. The flowers will be delighted.',
            },
          },
        ],
      },
      closing: {
        enabled: true,
        message: {
          es: 'Gracias por florecer con nosotros. Nos vemos en primavera.',
          en: 'Thank you for blooming with us. See you in spring.',
        },
        signature: { es: 'Renata y Emilio', en: 'Renata and Emilio' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-03-17' },
    appearance: {
      palette: 'rubor-terracota',
      fontPair: 'romantica',
      intro: 'monograma',
    },
  },
  guests: [
    {
      id: 'familia-ortega',
      name: 'Familia Ortega',
      passes: 4,
      note: {
        es: 'Les guardamos la mesa junto a los rosales.',
        en: 'We saved you the table by the rose bushes.',
      },
    },
    { id: 'tia-amelia', name: 'Tía Amelia', passes: 1 },
    { id: 'the-whitfields', name: 'The Whitfields', passes: 2, locale: 'en' },
    { id: 'nora', name: 'Nora', passes: 1, locale: 'en' },
  ],
};
