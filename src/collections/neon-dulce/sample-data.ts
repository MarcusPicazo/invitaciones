import type { CollectionSample, EventDataInput, SampleGuest } from '../_contract/types';

/**
 * Datos de ejemplo de Neón Dulce: el Sweet 16 ficticio de Renata. Personas,
 * lugares y enlaces son inventados, en español e inglés.
 *
 * Los espacios de medios son opcionales y la muestra los deja vacíos: la pieza
 * pinta ahí su propio arte (el letrero y las láminas de neón), nunca fotos.
 */

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const data: EventDataInput = {
  type: 'sweet16',
  title: { es: 'Sweet 16 de Renata', en: 'Renata’s Sweet 16' },
  date: '2027-11-13',
  time: '19:00',
  timeZone: 'America/Los_Angeles',
  locales: ['es', 'en'],
  primaryLocale: 'es',
  country: 'US',
  place: { es: 'Puerto Lirio, California', en: 'Puerto Lirio, California' },
  protagonists: [{ name: 'Renata', lastName: 'Solís Quintero' }],
  parents: [{ name: 'Mariana Quintero' }, { name: 'Iván Solís' }],
  chambelanes: [{ name: 'Emilio' }, { name: 'Dante' }, { name: 'Leo' }],
  damas: [
    { name: 'Ximena', role: { es: 'Mejor amiga', en: 'Best friend' } },
    { name: 'Abril' },
    { name: 'Noa' },
  ],
  venues: [
    {
      id: 'azotea',
      kind: 'reception',
      name: 'Azotea Luz Eléctrica',
      address: 'Calle del Faro 88, piso 9, Puerto Lirio',
      time: '19:00',
      mapUrl: mapSearch('Azotea Luz Eléctrica, Puerto Lirio'),
      note: {
        es: 'Sube por el elevador del lobby. La pista se enciende al atardecer.',
        en: 'Take the lobby elevator up. The dance floor lights up at sunset.',
      },
    },
  ],
  invitation: {
    tagline: { es: 'Mi Sweet 16', en: 'My Sweet 16' },
    message: {
      es: 'Una azotea, luces de neón y la playlist que llevo armando todo el año. Solo falta que llegues tú.',
      en: 'A rooftop, neon lights and the playlist I have been building all year. The only thing missing is you.',
    },
  },
  site: {
    intro: {
      es: 'Todo para la noche: horarios, cómo llegar, qué ponerte y un muro de fotos con secreto.',
      en: 'Everything for the night: times, directions, what to wear and a photo wall with a secret.',
    },
  },
  sections: {
    countdown: { enabled: true },
    venues: {
      note: {
        es: 'Hay estacionamiento en el sótano del edificio. Di que vienes a la fiesta de Renata.',
        en: 'There is parking in the building’s basement. Say you are here for Renata’s party.',
      },
    },
    schedule: {
      enabled: true,
      items: [
        { time: '19:00', title: { es: 'Llegada y fotos', en: 'Arrivals and photos' } },
        {
          time: '20:00',
          title: { es: 'Se encienden las luces', en: 'Lights on' },
          detail: {
            es: 'Brindis con limonada rosa y primer baile.',
            en: 'A pink lemonade toast and the first dance.',
          },
          highlight: true,
        },
        { time: '20:45', title: { es: 'Cena en la terraza', en: 'Dinner on the terrace' } },
        {
          time: '22:00',
          title: { es: 'Baile sorpresa', en: 'Surprise dance' },
          detail: { es: 'Llevamos meses ensayando.', en: 'We have been rehearsing for months.' },
          secret: true,
        },
        { time: '22:30', title: { es: 'Pista abierta', en: 'Open dance floor' } },
      ],
    },
    dressCode: {
      enabled: true,
      code: { es: 'Brilla en la oscuridad', en: 'Glow in the dark' },
      detail: {
        es: 'Algo que brille: lentejuelas, colores neón o blanco. Tenis bienvenidos.',
        en: 'Something that glows: sequins, neon colors or white. Sneakers welcome.',
      },
      suggestions: [
        { es: 'Colores neón', en: 'Neon colors' },
        { es: 'Tenis para bailar', en: 'Sneakers for dancing' },
      ],
      recommendedColors: [
        { hex: '#FF3FA4', name: { es: 'Rosa neón', en: 'Neon pink' } },
        { hex: '#7CF5E6', name: { es: 'Menta', en: 'Mint' } },
        { hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } },
      ],
    },
    gallery: { enabled: true },
    music: {
      enabled: true,
      intro: {
        es: 'Estas ya suenan en los ensayos. Pide la tuya al confirmar.',
        en: 'These are already playing at rehearsals. Request yours when you RSVP.',
      },
      playlist: [
        { title: 'Luces de azotea' },
        { title: 'Corazón en estéreo' },
        { title: 'Medianoche rosa' },
        { title: 'Otra vez, otra vez' },
      ],
      playlistUrl: 'https://musica.example.com/renata-16',
    },
    gifts: {
      enabled: true,
      intro: {
        es: 'Que vengas es el mejor regalo. Si quieres traer algo, aquí hay dos ideas.',
        en: 'Having you there is the best gift. If you would like to bring something, here are two ideas.',
      },
      items: [
        {
          kind: 'registry',
          title: { es: 'Lista de deseos', en: 'Wish list' },
          detail: {
            es: 'Cosas para mi cuarto y mi cámara.',
            en: 'Things for my room and my camera.',
          },
          url: 'https://regalos.example.com/renata',
        },
        {
          kind: 'cash',
          title: { es: 'Buzón de sobres', en: 'Envelope box' },
          detail: {
            es: 'Habrá un buzón de neón junto a la entrada.',
            en: 'There will be a neon mailbox by the entrance.',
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
          name: 'Posada del Faro Lila',
          detail: { es: 'A dos cuadras de la azotea.', en: 'Two blocks from the rooftop.' },
          code: 'RENATA',
          url: 'https://posada-del-faro-lila.example.com/reservas',
        },
      ],
    },
    notes: {
      enabled: true,
      items: [
        {
          title: { es: '¿Puedo llevar a alguien?', en: 'Can I bring someone?' },
          text: {
            es: 'Tu invitación dice cuántos lugares tienes. Si necesitas otro, escríbele a mi mamá.',
            en: 'Your invitation says how many spots you have. If you need another, text my mom.',
          },
        },
        {
          title: { es: '¿A qué hora termina?', en: 'What time does it end?' },
          text: {
            es: 'La azotea cierra a la medianoche.',
            en: 'The rooftop closes at midnight.',
          },
        },
      ],
    },
    closing: {
      enabled: true,
      message: {
        es: 'Gracias por ser parte de esta noche. Prometo que las luces no se apagan temprano.',
        en: 'Thank you for being part of this night. I promise the lights will not go out early.',
      },
      signature: { es: 'Renata', en: 'Renata' },
    },
  },
  rsvp: { enabled: true, deadline: '2027-10-23' },
  appearance: {
    palette: 'neon-rosa',
    fontPair: 'grotesca',
    intro: 'tubos',
  },
};

const guests: SampleGuest[] = [
  {
    id: 'primas-ortega',
    name: 'Primas Ortega',
    passes: 3,
    note: {
      es: 'Su mesa está pegada a la pista.',
      en: 'Your table is right by the dance floor.',
    },
  },
  { id: 'tia-marisol', name: 'Tía Marisol', passes: 1 },
  { id: 'the-nakamuras', name: 'The Nakamuras', passes: 4, locale: 'en' },
  { id: 'coach-riley', name: 'Coach Riley', passes: 1, locale: 'en' },
];

/**
 * La misma fiesta contada como XV años: cambian el tipo de evento y los textos
 * de la anfitriona que nombran la edad, y se suma la misa. La demo la muestra
 * en `/demo/<idioma>/neon-dulce/<pieza>/quince`.
 */
const quinceData: EventDataInput = {
  ...data,
  type: 'quince',
  title: { es: 'XV años de Renata', en: 'Renata’s Quinceañera' },
  invitation: {
    ...data.invitation,
    tagline: { es: 'Mis XV años', en: 'My quinceañera' },
  },
  venues: [
    {
      id: 'misa',
      kind: 'religious',
      name: 'Capilla de la Luz del Mar',
      address: 'Paseo de las Gaviotas 12, Puerto Lirio',
      time: '17:30',
      mapUrl: mapSearch('Capilla de la Luz del Mar, Puerto Lirio'),
    },
    ...(data.venues ?? []),
  ],
  damas: [
    { name: 'Ximena', role: { es: 'Dama de honor', en: 'Dama of honor' } },
    { name: 'Abril' },
    { name: 'Noa' },
  ],
  chambelanes: [
    { name: 'Emilio', role: { es: 'Chambelán de honor', en: 'Chambelán of honor' } },
    { name: 'Dante' },
    { name: 'Leo' },
  ],
  sections: {
    ...data.sections,
    music: {
      ...data.sections?.music,
      playlistUrl: 'https://musica.example.com/renata-xv',
    },
  },
};

export const sample: CollectionSample = {
  data,
  guests,
  variants: { quince: { data: quinceData } },
};
