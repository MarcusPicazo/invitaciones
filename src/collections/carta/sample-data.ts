import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Carta: personas y lugares inventados, en español e inglés.
 * Llenan todas las secciones que la colección sabe pintar; lo que no aparezca
 * aquí no se prueba.
 *
 * Carta no tiene espacios de medios obligatorios: las polaroids de la historia
 * son opcionales y, vacías, muestran los dibujos a tinta de la colección.
 */

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Elena & Tomás', en: 'Elena & Tomás' },
    date: '2027-10-09',
    time: '17:00',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'San Lorenzo del Río, Valle Hondo', en: 'San Lorenzo del Río, Valle Hondo' },
    protagonists: [
      { name: 'Elena', lastName: 'Sandoval Ibarra' },
      { name: 'Tomás', lastName: 'Quiroga Leal' },
    ],
    parents: [
      { name: 'Rosa Ibarra', role: { es: 'Madre de la novia', en: 'Mother of the bride' } },
      { name: 'Héctor Sandoval', role: { es: 'Padre de la novia', en: 'Father of the bride' } },
      { name: 'Pilar Leal', role: { es: 'Madre del novio', en: 'Mother of the groom' } },
      { name: 'Ramiro Quiroga', role: { es: 'Padre del novio', en: 'Father of the groom' } },
    ],
    venues: [
      {
        id: 'templo',
        kind: 'religious',
        name: 'Templo de San Lorenzo',
        address: 'Plaza de la Fuente 3, San Lorenzo del Río',
        time: '17:00',
        mapUrl: mapSearch('Templo de San Lorenzo, San Lorenzo del Río'),
        note: {
          es: 'Las campanas suenan a las cinco en punto.',
          en: 'The bells ring at five o’clock sharp.',
        },
      },
      {
        id: 'imprenta',
        kind: 'reception',
        name: 'La Antigua Imprenta',
        address: 'Callejón del Tintero 11, San Lorenzo del Río',
        time: '19:00',
        mapUrl: mapSearch('La Antigua Imprenta, San Lorenzo del Río'),
        note: {
          es: 'Cena en el patio, entre prensas y cajas de tipos.',
          en: 'Dinner in the courtyard, among presses and type cases.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: 'We’re getting married' },
      message: {
        es: 'Nos escribimos cartas durante tres años antes de vivir en la misma ciudad. Esta es la más importante que hemos enviado: queremos que estés con nosotros el día de nuestra boda.',
        en: 'We wrote each other letters for three years before we lived in the same city. This is the most important one we have ever sent: we want you with us on our wedding day.',
      },
    },
    site: {
      intro: {
        es: 'En este cuaderno apuntamos todo lo que necesitas: horarios, lugares y algunos consejos.',
        en: 'In this notebook we wrote down everything you need: times, places and a few tips.',
      },
    },
    sections: {
      countdown: { enabled: true },
      venues: {
        note: {
          es: 'Del templo a la imprenta se llega caminando en ocho minutos, por el callejón empedrado.',
          en: 'The print shop is an eight-minute walk from the church, along the cobbled alley.',
        },
      },
      story: {
        enabled: true,
        intro: {
          es: 'Cuatro instantáneas, de la primera carta a la última pregunta.',
          en: 'Four snapshots, from the first letter to the last question.',
        },
        milestones: [
          {
            label: '2018',
            title: { es: 'La primera carta', en: 'The first letter' },
            text: {
              es: 'Tomás se fue a estudiar lejos. Elena le escribió para devolverle un libro prestado, y él contestó con cuatro páginas.',
              en: 'Tomás left to study far away. Elena wrote to return a borrowed book, and he answered with four pages.',
            },
          },
          {
            label: '2020',
            title: { es: 'Un buzón lleno', en: 'A full mailbox' },
            text: {
              es: 'Ciento doce sobres en una caja de zapatos. Algunos solo traían un boleto de tren o una flor aplastada.',
              en: 'One hundred and twelve envelopes in a shoebox. Some held only a train ticket or a pressed flower.',
            },
          },
          {
            label: '2023',
            title: { es: 'La misma dirección', en: 'The same address' },
            text: {
              es: 'Por fin un solo buzón. Seguimos dejándonos notas en la mesa de la cocina.',
              en: 'One mailbox at last. We still leave each other notes on the kitchen table.',
            },
          },
          {
            label: '2026',
            title: { es: 'La última pregunta', en: 'The last question' },
            text: {
              es: 'Llegó en un sobre cerrado con lacre, sin remitente. La respuesta cabía en una palabra.',
              en: 'It came in an envelope sealed with wax, no return address. The answer fit in one word.',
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
            detail: { es: 'En el templo, puntual.', en: 'At the church, right on time.' },
            venueId: 'templo',
          },
          {
            time: '19:00',
            title: { es: 'Brindis en el patio', en: 'Toast in the courtyard' },
            venueId: 'imprenta',
          },
          {
            time: '20:30',
            title: { es: 'Cena', en: 'Dinner' },
            detail: {
              es: 'Cada lugar tiene una carta con tu nombre.',
              en: 'Every seat has a letter with your name on it.',
            },
          },
          { time: '22:00', title: { es: 'Primer baile', en: 'First dance' }, highlight: true },
          {
            time: '00:00',
            title: { es: 'Correo de medianoche', en: 'Midnight mail' },
            detail: { es: 'No vamos a contar más.', en: 'We won’t say more.' },
            secret: true,
          },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal', en: 'Formal' },
        detail: {
          es: 'El patio es de piedra: mejor tacón ancho. En octubre refresca por la noche.',
          en: 'The courtyard is cobbled: block heels work best. October evenings get cool.',
        },
        suggestions: [
          { es: 'Tonos tierra y joyería dorada', en: 'Earth tones and gold jewelry' },
          { es: 'Un abrigo ligero para la noche', en: 'A light coat for the evening' },
        ],
        recommendedColors: [
          { hex: '#C9A96E', name: { es: 'Champaña', en: 'Champagne' } },
          { hex: '#8C5A44', name: { es: 'Canela', en: 'Cinnamon' } },
          { hex: '#5E6B5A', name: { es: 'Olivo', en: 'Olive' } },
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
            name: 'Posada del Tintero',
            detail: { es: 'A dos calles de la imprenta.', en: 'Two blocks from the print shop.' },
            code: 'ELENAYTOMAS',
            url: 'https://posada-del-tintero.example.com/reservas',
          },
          {
            name: 'Casa de la Fuente',
            detail: {
              es: 'Frente a la plaza, con desayuno.',
              en: 'Facing the square, breakfast included.',
            },
            url: 'https://casa-de-la-fuente.example.com',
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
              es: 'Cosas para la casa del buzón compartido.',
              en: 'Things for the house with the shared mailbox.',
            },
            url: 'https://regalos.example.com/elena-y-tomas',
          },
          {
            kind: 'cash',
            title: { es: 'Luna de miel', en: 'Honeymoon fund' },
            detail: {
              es: 'Habrá un buzón en la recepción.',
              en: 'There will be a mailbox at the reception.',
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
              es: 'Sí, junto a la plaza. El centro se recorre mejor a pie.',
              en: 'Yes, next to the square. The old town is best explored on foot.',
            },
          },
        ],
      },
      closing: {
        enabled: true,
        message: {
          es: 'Gracias por leer hasta aquí. Guarda esta carta: la respuesta nos la das en persona.',
          en: 'Thank you for reading this far. Keep this letter: you can give us your answer in person.',
        },
        signature: { es: 'Elena y Tomás', en: 'Elena and Tomás' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-09-09' },
    appearance: {
      palette: 'marfil-champana',
      fontPair: 'caligrafica',
      intro: 'carta',
    },
  },
  guests: [
    {
      id: 'familia-olmedo',
      name: 'Familia Olmedo',
      passes: 4,
      note: {
        es: 'Traigan la caja de cartas de la abuela: queremos leerlas juntos.',
        en: 'Bring Grandma’s box of letters: we want to read them together.',
      },
    },
    { id: 'tio-anselmo', name: 'Tío Anselmo', passes: 1 },
    { id: 'the-whitfields', name: 'The Whitfields', passes: 2, locale: 'en' },
    { id: 'nora', name: 'Nora', passes: 1, locale: 'en' },
  ],
};
