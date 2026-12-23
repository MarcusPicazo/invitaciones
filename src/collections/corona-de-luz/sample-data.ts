import type { CollectionSample, EventDataInput, SampleGuest } from '../_contract/types';

import portraitFile from './sample-portrait.svg';

/**
 * Datos de ejemplo de Corona de Luz: los XV años ficticios de Isabela. Personas,
 * lugares y enlaces son inventados, en español e inglés.
 *
 * El retrato es un espacio obligatorio: la muestra lo llena con una ilustración
 * propia (`sample-portrait.svg`, nunca una foto ni una persona real) que la pieza
 * etiqueta como "Imagen de muestra".
 */

/**
 * Dirección del retrato de muestra. Es un archivo aparte (no una dirección
 * `data:`) para que cargue como cargará la foto de verdad: una petición de
 * imagen. Al compilar, la importación es un objeto con `src`; en las pruebas,
 * la dirección sola.
 */
const samplePortrait: string =
  typeof portraitFile === 'string' ? portraitFile : (portraitFile as { src: string }).src;

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const data: EventDataInput = {
  type: 'quince',
  title: { es: 'XV años de Isabela', en: 'Isabela’s Quinceañera' },
  date: '2027-09-18',
  time: '18:30',
  timeZone: 'America/Chicago',
  locales: ['es', 'en'],
  primaryLocale: 'es',
  country: 'US',
  place: { es: 'Valle Lucero, Texas', en: 'Valle Lucero, Texas' },
  protagonists: [{ name: 'Isabela', lastName: 'Montenegro Aldana' }],
  parents: [{ name: 'Rebeca Aldana' }, { name: 'Héctor Montenegro' }],
  godparents: [
    {
      name: 'Marcela y Joaquín Beltrán',
      role: { es: 'Padrinos de honor', en: 'Godparents of honor' },
    },
    {
      name: 'Tía Olivia Aldana',
      role: { es: 'Madrina de corona', en: 'Godmother of the crown' },
    },
    {
      name: 'Abuelos Montenegro',
      role: { es: 'Padrinos de vals', en: 'Godparents of the waltz' },
    },
    {
      name: 'Familia Quiroga Lara',
      role: { es: 'Padrinos de brindis', en: 'Godparents of the toast' },
    },
  ],
  chambelanes: [
    { name: 'Andrés', role: { es: 'Chambelán de honor', en: 'Chambelán of honor' } },
    { name: 'Nicolás' },
    { name: 'Gael' },
    { name: 'Bruno' },
  ],
  damas: [
    { name: 'Paulina', role: { es: 'Dama de honor', en: 'Dama of honor' } },
    { name: 'Elisa' },
    { name: 'Aitana' },
    { name: 'Noelia' },
  ],
  venues: [
    {
      id: 'misa',
      kind: 'religious',
      name: 'Parroquia de Santa Lumina del Valle',
      address: 'Calle del Candil 210, Valle Lucero',
      time: '18:30',
      mapUrl: mapSearch('Parroquia de Santa Lumina del Valle, Valle Lucero'),
      note: {
        es: 'La misa empieza puntual. Llega quince minutos antes.',
        en: 'Mass starts right on time. Please arrive a little early.',
      },
    },
    {
      id: 'salon',
      kind: 'reception',
      name: 'Salón Gran Candil',
      address: 'Avenida de los Espejos 1480, Valle Lucero',
      time: '20:00',
      mapUrl: mapSearch('Salón Gran Candil, Valle Lucero'),
      note: {
        es: 'Cena, vals y baile bajo los candiles.',
        en: 'Dinner, the waltz and dancing under the chandeliers.',
      },
    },
  ],
  invitation: {
    tagline: { es: 'Mis XV años', en: 'My quinceañera' },
    message: {
      es: 'Hay noches que se guardan para siempre. Quiero que estés en la mía: una misa, un vals con mi papá y una pista encendida hasta que se apague la última luz.',
      en: 'Some nights are kept forever. I want you in mine: a mass, a waltz with my dad and a dance floor that glows until the last light goes out.',
    },
  },
  site: {
    intro: {
      es: 'Aquí está todo para acompañarme: horarios, lugares, mi corte de honor y algunos consejos.',
      en: 'Here is everything you need to join me: times, places, my court of honor and a few tips.',
    },
  },
  sections: {
    countdown: { enabled: true },
    venues: {
      note: {
        es: 'Del templo al salón hay doce minutos en coche. Hay estacionamiento en los dos.',
        en: 'The church and the ballroom are twelve minutes apart by car. Both have parking.',
      },
    },
    schedule: {
      enabled: true,
      items: [
        {
          time: '18:30',
          title: { es: 'Misa de acción de gracias', en: 'Thanksgiving mass' },
          venueId: 'misa',
        },
        {
          time: '20:00',
          title: { es: 'Recepción y brindis', en: 'Reception and toast' },
          venueId: 'salon',
        },
        {
          time: '21:00',
          title: { es: 'El vals', en: 'The waltz' },
          detail: {
            es: 'Con mi papá, mis chambelanes y mis damas.',
            en: 'With my dad, my escorts and my damas.',
          },
          highlight: true,
        },
        { time: '21:30', title: { es: 'Cena', en: 'Dinner' } },
        {
          time: '22:30',
          title: { es: 'Baile sorpresa', en: 'Surprise dance' },
          detail: {
            es: 'Llevamos meses ensayando.',
            en: 'We have been rehearsing for months.',
          },
          secret: true,
        },
        {
          time: '23:00',
          title: { es: 'Se abre la pista', en: 'The dance floor opens' },
        },
      ],
    },
    dressCode: {
      enabled: true,
      code: { es: 'Formal de noche', en: 'Evening formal' },
      detail: {
        es: 'Vestido largo o de coctel; traje oscuro. El salón tiene aire acondicionado.',
        en: 'Long or cocktail dress; dark suit. The ballroom is air-conditioned.',
      },
      suggestions: [
        { es: 'Tonos neutros y joya', en: 'Neutrals and jewel tones' },
        { es: 'Zapato cómodo para bailar', en: 'Comfortable shoes for dancing' },
      ],
      recommendedColors: [
        { hex: '#1F2A44', name: { es: 'Azul noche', en: 'Midnight blue' } },
        { hex: '#6E7F6A', name: { es: 'Salvia', en: 'Sage' } },
        { hex: '#B8B2A7', name: { es: 'Gris perla', en: 'Pearl gray' } },
      ],
      avoidColors: [
        { hex: '#E8B7A8', name: { es: 'Oro rosa', en: 'Rose gold' } },
        { hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } },
      ],
    },
    gallery: { enabled: true },
    gifts: {
      enabled: true,
      intro: {
        es: 'Tu presencia es mi mejor regalo. Si quieres tener un detalle, aquí hay dos ideas.',
        en: 'Having you there is the best gift. If you would like to give something, here are two ideas.',
      },
      items: [
        {
          kind: 'registry',
          title: { es: 'Mesa de regalos', en: 'Gift registry' },
          detail: { es: 'Cosas para mi cuarto nuevo.', en: 'Things for my new room.' },
          url: 'https://regalos.example.com/isabela',
        },
        {
          kind: 'cash',
          title: { es: 'Lluvia de sobres', en: 'Envelope shower' },
          detail: {
            es: 'Habrá un cofre en la entrada del salón.',
            en: 'There will be a chest at the ballroom entrance.',
          },
        },
      ],
    },
    lodging: {
      enabled: true,
      intro: {
        es: 'Para quienes vienen de fuera, apartamos habitaciones con tarifa especial.',
        en: 'For out-of-town guests, we are holding rooms at a special rate.',
      },
      items: [
        {
          name: 'Posada del Candil',
          detail: { es: 'A cinco minutos del salón.', en: 'Five minutes from the ballroom.' },
          code: 'ISABELA',
          url: 'https://posada-del-candil.example.com/reservas',
        },
      ],
    },
    notes: {
      enabled: true,
      items: [
        {
          title: { es: '¿Puedo llevar niños?', en: 'Can I bring children?' },
          text: {
            es: 'Sí, son bienvenidos. Habrá una mesa para ellos.',
            en: 'Yes, they are welcome. There will be a table just for them.',
          },
        },
        {
          title: { es: '¿A qué hora termina?', en: 'What time does it end?' },
          text: {
            es: 'El salón cierra a las dos de la mañana.',
            en: 'The ballroom closes at two in the morning.',
          },
        },
      ],
    },
    closing: {
      enabled: true,
      message: {
        es: 'Gracias por ser parte de mi historia. La corona es mía, pero la noche es de todos.',
        en: 'Thank you for being part of my story. The crown is mine, but the night belongs to everyone.',
      },
      signature: { es: 'Isabela', en: 'Isabela' },
    },
  },
  rsvp: { enabled: true, deadline: '2027-08-28' },
  appearance: {
    palette: 'oro-rosa-perla',
    fontPair: 'romantica',
    intro: 'destellos',
    media: {
      portrait: [
        {
          kind: 'image',
          src: samplePortrait,
          width: 400,
          height: 500,
          focal: { x: 0.5, y: 0.34 },
        },
      ],
    },
  },
};

const guests: SampleGuest[] = [
  {
    id: 'familia-beltran',
    name: 'Familia Beltrán',
    passes: 4,
    note: {
      es: 'Su mesa está junto a la pista, cerca de la familia.',
      en: 'Your table is next to the dance floor, close to the family.',
    },
  },
  { id: 'abuela-teresa', name: 'Abuela Teresa', passes: 1 },
  { id: 'the-whitfields', name: 'The Whitfields', passes: 3, locale: 'en' },
  { id: 'coach-dana', name: 'Coach Dana', passes: 1, locale: 'en' },
];

/**
 * La misma fiesta contada como Sweet 16: cambian el tipo de evento y los textos
 * de la anfitriona que nombran la edad. La demo la muestra en
 * `/demo/<idioma>/corona-de-luz/<pieza>/sweet16`.
 */
const sweet16Data: EventDataInput = {
  ...data,
  type: 'sweet16',
  title: { es: 'Sweet 16 de Isabela', en: 'Isabela’s Sweet 16' },
  invitation: {
    ...data.invitation,
    tagline: { es: 'Mi Sweet 16', en: 'My Sweet 16' },
  },
  venues: data.venues?.map((venue) =>
    venue.id === 'misa'
      ? {
          ...venue,
          note: {
            es: 'La misa empieza puntual. Llega unos minutos antes.',
            en: 'Mass starts right on time. Please arrive a little early.',
          },
        }
      : venue,
  ),
};

export const sample: CollectionSample = {
  data,
  guests,
  variants: { sweet16: { data: sweet16Data } },
};
