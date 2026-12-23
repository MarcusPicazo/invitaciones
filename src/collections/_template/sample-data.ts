import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo para la demo del catálogo y para `collections:check`.
 * Usa datos ficticios, en español e inglés, y llena TODAS las secciones que tu
 * diseño sabe pintar: lo que no aparezca aquí no se prueba.
 */
export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Lucía & Andrés', en: 'Lucía & Andrés' },
    date: '2027-10-09',
    time: '17:30',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'Oaxaca, México', en: 'Oaxaca, Mexico' },
    protagonists: [{ name: 'Lucía' }, { name: 'Andrés' }],
    parents: [
      { name: 'Elena Robles', role: { es: 'Madre de la novia', en: 'Mother of the bride' } },
      { name: 'Jorge Salas', role: { es: 'Padre del novio', en: 'Father of the groom' } },
    ],
    venues: [
      {
        id: 'ceremonia',
        kind: 'religious',
        name: 'Templo de San Matías del Río',
        address: 'Calle de los Laureles 12, Oaxaca',
        time: '17:30',
        mapUrl: 'https://maps.example.com/templo',
      },
      {
        id: 'recepcion',
        kind: 'reception',
        name: 'Huerta Los Colorines',
        address: 'Camino Viejo s/n, Oaxaca',
        time: '19:00',
        mapUrl: 'https://maps.example.com/huerta',
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: 'We are getting married' },
      message: {
        es: 'Queremos compartir este día con las personas que más queremos.',
        en: 'We want to share this day with the people we love most.',
      },
    },
    sections: {
      countdown: { enabled: true },
      schedule: {
        enabled: true,
        items: [
          { time: '17:30', title: { es: 'Ceremonia', en: 'Ceremony' }, venueId: 'ceremonia' },
          { time: '19:00', title: { es: 'Recepción', en: 'Reception' }, venueId: 'recepcion' },
          { time: '21:00', title: { es: 'Primer baile', en: 'First dance' }, highlight: true },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal', en: 'Formal' },
        detail: {
          es: 'La recepción es en jardín: zapato cómodo.',
          en: 'The reception is outdoors: wear comfortable shoes.',
        },
      },
      gifts: {
        enabled: true,
        items: [
          {
            kind: 'registry',
            title: { es: 'Mesa de regalos', en: 'Gift registry' },
            url: 'https://regalos.example.com/lucia-y-andres',
          },
        ],
      },
      notes: {
        enabled: true,
        items: [
          {
            title: { es: 'Solo adultos', en: 'Adults only' },
            text: {
              es: 'Queremos que disfruten la noche: la celebración es solo para adultos.',
              en: 'We want you to enjoy the night: this is an adults-only celebration.',
            },
          },
        ],
      },
    },
    rsvp: { enabled: true, deadline: '2027-09-01' },
    appearance: { palette: 'marfil-champana' },
  },
  guests: [
    { id: 'familia-ejemplo', name: 'Familia Ejemplo', passes: 4 },
    { id: 'invitada', name: 'Marina', passes: 1 },
    { id: 'the-smiths', name: 'The Smiths', passes: 2, locale: 'en' },
  ],
};
