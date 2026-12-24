import type { CollectionSample, EventDataInput, SampleGuest } from '../_contract/types';

import portraitFile from './sample-portrait.svg';

/**
 * Datos de ejemplo de Promoción: la graduación ficticia de Valentina. Personas,
 * escuela, lugares y enlaces son inventados, en español e inglés.
 *
 * El retrato es un espacio obligatorio: la muestra lo llena con una ilustración
 * propia (`sample-portrait.svg`, nunca una foto ni una persona real) que la pieza
 * etiqueta como "Imagen de muestra". Las voces van solo en texto: la muestra no
 * trae audios.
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
  type: 'graduation',
  title: { es: 'Graduación de Valentina', en: 'Valentina’s Graduation' },
  date: '2027-05-22',
  time: '17:00',
  timeZone: 'America/Phoenix',
  locales: ['es', 'en'],
  primaryLocale: 'es',
  country: 'US',
  place: { es: 'Lomas del Alba, Arizona', en: 'Lomas del Alba, Arizona' },
  protagonists: [{ name: 'Valentina', lastName: 'Arriaga Solís' }],
  parents: [{ name: 'Lucía Solís' }, { name: 'Ramiro Arriaga' }],
  graduation: {
    school: 'Universidad Río Ámbar',
    degree: { es: 'Licenciatura en Arquitectura', en: 'Bachelor of Architecture' },
    honorific: { es: 'Arq.', en: 'B.Arch.' },
    classYear: 2027,
    startYear: 2022,
  },
  venues: [
    {
      id: 'ceremonia',
      kind: 'civil',
      name: 'Auditorio Río Ámbar',
      address: 'Paseo de los Fresnos 120, Lomas del Alba, Arizona',
      time: '17:00',
      mapUrl: mapSearch('Auditorio Río Ámbar, Lomas del Alba'),
      note: {
        es: 'Las puertas abren a las 4:15. Cada graduado tiene lugares reservados en la sección B.',
        en: 'Doors open at 4:15. Each graduate has reserved seats in section B.',
      },
    },
    {
      id: 'fiesta',
      kind: 'reception',
      name: 'Terraza Los Cipreses',
      address: 'Camino del Mirador 48, Lomas del Alba, Arizona',
      time: '19:30',
      mapUrl: mapSearch('Terraza Los Cipreses, Lomas del Alba'),
      note: {
        es: 'A diez minutos del auditorio. Hay estacionamiento.',
        en: 'Ten minutes from the auditorium. Parking available.',
      },
    },
  ],
  invitation: {
    tagline: { es: '¡Me gradúo!', en: 'I’m graduating!' },
    message: {
      es: 'Cinco años, cuarenta y tantas maquetas y demasiado café después, por fin llega el día. Nada de esto habría pasado sin ustedes: vengan a verlo y a celebrarlo conmigo.',
      en: 'Five years, forty-something scale models and far too much coffee later, the day is finally here. None of it would have happened without you: come see it and celebrate with me.',
    },
  },
  site: {
    intro: {
      es: 'Aquí está todo lo que necesitas para acompañarme: horarios, lugares y un poco del camino.',
      en: 'Everything you need to be there with me: times, places and a bit of the road here.',
    },
  },
  sections: {
    countdown: { enabled: true },
    story: {
      enabled: true,
      intro: {
        es: 'Cinco años caben en cinco paradas.',
        en: 'Five years fit into five stops.',
      },
      milestones: [
        {
          label: '2022',
          title: { es: 'Primer día, primera maqueta', en: 'First day, first model' },
          text: {
            es: 'Llegué con una regla T prestada y salí con cartón pegado en los dedos.',
            en: 'I showed up with a borrowed T-square and left with cardboard glued to my fingers.',
          },
        },
        {
          label: '2023',
          title: { es: 'El taller que no dormía', en: 'The studio that never slept' },
          text: {
            es: 'Aprendí que una entrega se termina a las 6:58 para las 7:00.',
            en: 'I learned that a project due at 7:00 gets finished at 6:58.',
          },
        },
        {
          label: '2024',
          title: { es: 'Un semestre lejos de casa', en: 'A semester far from home' },
          text: {
            es: 'Cuadernos llenos de plazas, puentes y fachadas que dibujé caminando.',
            en: 'Notebooks full of plazas, bridges and facades I sketched while walking.',
          },
        },
        {
          label: '2026',
          title: { es: 'Mi primera obra', en: 'My first build' },
          text: {
            es: 'Prácticas con casco: un pabellón pequeño que sí se construyó.',
            en: 'An internship in a hard hat: a small pavilion that actually got built.',
          },
        },
        {
          label: '2027',
          title: { es: 'La tesis y el birrete', en: 'The thesis and the cap' },
          text: {
            es: 'Una biblioteca de barrio en papel… y el título en la mano.',
            en: 'A neighborhood library on paper… and the degree in hand.',
          },
        },
      ],
    },
    voices: {
      enabled: true,
      intro: {
        es: 'Les pedí unas palabras. Esto dijeron.',
        en: 'I asked them for a few words. Here is what they said.',
      },
      items: [
        {
          name: 'Lucía Solís',
          role: { es: 'Mamá', en: 'Mom' },
          text: {
            es: 'De niña dibujabas casas con jardín en el techo. Hoy ya sabes cómo sostenerlas. Estoy orgullosísima de ti.',
            en: 'As a little girl you drew houses with gardens on the roof. Now you know how to hold them up. I could not be prouder.',
          },
        },
        {
          name: 'Abuelo Chema',
          role: { es: 'Abuelo', en: 'Grandpa' },
          text: {
            es: 'Yo levanté paredes toda mi vida. Tú las vas a imaginar primero. Eso es llegar más lejos.',
            en: 'I put up walls my whole life. You will imagine them first. That is going further.',
          },
        },
        {
          name: 'Mariana Ochoa',
          role: { es: 'Mejor amiga', en: 'Best friend' },
          text: {
            es: 'Sobrevivimos a las entregas, al plóter descompuesto y a ese semestre. Te toca brindar primero.',
            en: 'We survived the deadlines, the broken plotter and that one semester. You get the first toast.',
          },
        },
      ],
    },
    schedule: {
      enabled: true,
      items: [
        {
          time: '16:15',
          title: { es: 'Llegada y fotos', en: 'Arrival and photos' },
          venueId: 'ceremonia',
        },
        {
          time: '17:00',
          title: { es: 'Ceremonia de graduación', en: 'Commencement ceremony' },
          detail: {
            es: 'Entrega de títulos y el lanzamiento de birretes.',
            en: 'Degrees are conferred, then the cap toss.',
          },
          venueId: 'ceremonia',
          highlight: true,
        },
        {
          time: '19:30',
          title: { es: 'Cena y brindis', en: 'Dinner and toast' },
          venueId: 'fiesta',
        },
        {
          time: '21:00',
          title: { es: 'Baile', en: 'Dancing' },
          detail: { es: 'Hasta que el cuerpo aguante.', en: 'For as long as we can stand.' },
          venueId: 'fiesta',
        },
        {
          time: '22:30',
          title: { es: 'Algo más', en: 'One more thing' },
          venueId: 'fiesta',
          secret: true,
        },
      ],
    },
    dressCode: {
      enabled: true,
      code: { es: 'Formal de tarde', en: 'Afternoon formal' },
      detail: {
        es: 'La ceremonia es bajo techo y la fiesta en terraza: trae algo para el fresco de la noche.',
        en: 'The ceremony is indoors and the party is on a terrace: bring a layer for the evening.',
      },
      suggestions: [
        { es: 'Zapato cómodo para bailar', en: 'Comfortable shoes for dancing' },
        { es: 'Un abrigo ligero', en: 'A light jacket' },
      ],
    },
    gifts: {
      enabled: true,
      intro: {
        es: 'Su compañía es el regalo. Si quieren sumar algo, aquí hay dos ideas.',
        en: 'Your company is the gift. If you would like to add something, here are two ideas.',
      },
      items: [
        {
          kind: 'cash',
          title: { es: 'Fondo para mi primer estudio', en: 'A fund for my first studio' },
          detail: {
            es: 'Habrá un sobre en la mesa de entrada.',
            en: 'There will be an envelope at the welcome table.',
          },
        },
        {
          kind: 'other',
          title: { es: 'Un libro que te haya marcado', en: 'A book that shaped you' },
          detail: {
            es: 'Con dedicatoria, para empezar mi biblioteca.',
            en: 'Signed by you, to start my library.',
          },
        },
      ],
    },
    notes: {
      enabled: true,
      items: [
        {
          title: { es: '¿Puedo llevar a alguien más?', en: 'Can I bring someone else?' },
          text: {
            es: 'El auditorio tiene lugares contados: los de tu invitación son los que hay.',
            en: 'The auditorium has limited seating: the seats on your invitation are the ones we have.',
          },
        },
        {
          title: { es: '¿Habrá transmisión?', en: 'Will it be streamed?' },
          text: {
            es: 'Sí, la escuela transmite la ceremonia. El enlace llega un día antes.',
            en: 'Yes, the school streams the ceremony. The link arrives the day before.',
          },
        },
      ],
    },
    closing: {
      enabled: true,
      message: {
        es: 'Gracias por cada desvelo acompañado.',
        en: 'Thank you for every late night you kept me company.',
      },
      signature: { es: 'Valentina', en: 'Valentina' },
    },
  },
  rsvp: { enabled: true, deadline: '2027-05-08' },
  appearance: {
    palette: 'marino-oro',
    fontPair: 'grotesca',
    intro: 'cuenta',
    motion: 'cine',
    media: {
      portrait: [{ kind: 'image', src: samplePortrait, width: 400, height: 500 }],
    },
  },
};

const guests: SampleGuest[] = [
  {
    id: 'familia-robles',
    name: 'Familia Robles Anaya',
    passes: 4,
    note: {
      es: 'Tío Beto: te toca el primer brindis.',
      en: 'Uncle Beto: the first toast is yours.',
    },
  },
  { id: 'tia-maru', name: 'Tía Maru', passes: 1 },
  { id: 'the-hendersons', name: 'The Henderson Family', passes: 3, locale: 'en' },
];

export const sample: CollectionSample = { data, guests };
