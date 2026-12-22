import type { CollectionSample, EventDataInput, SampleGuest } from '../_contract/types';

/**
 * Datos de ejemplo de Quince Vueltas: los XV años ficticios de Valentina en
 * Guadalajara. Son los mismos de la demo original, en español e inglés.
 * Personas, lugares y mesa de regalos son inventados.
 *
 * Los títulos aceptan `*énfasis*`: esa parte se pinta en cursiva y con acento.
 */
const data: EventDataInput = {
  type: 'quince',
  title: { es: 'XV de Valentina', en: 'Valentina’s Quince' },
  date: '2027-06-12',
  time: '18:00',
  timeZone: 'America/Mexico_City',
  locales: ['es', 'en'],
  primaryLocale: 'es',
  country: 'MX',
  place: { es: 'Guadalajara, Jal.', en: 'Guadalajara, Jal.' },
  protagonists: [{ name: 'Valentina', lastName: 'Ríos Méndez' }],
  parents: [
    { name: 'Mariana Méndez', role: { es: 'Sus padres', en: 'Her parents' } },
    { name: 'Rodrigo Ríos', role: { es: 'Sus padres', en: 'Her parents' } },
  ],
  godparents: [{ name: 'Lucía & Ernesto Ortiz', role: { es: 'Padrinos', en: 'Godparents' } }],
  chambelanes: [
    { name: 'Emiliano', role: { es: 'Chambelán de honor', en: 'Chambelán of honor' } },
    { name: 'Santiago' },
    { name: 'Mateo' },
    { name: 'Leonardo' },
    { name: 'Iker' },
    { name: 'Sebastián' },
  ],
  damas: [
    { name: 'Renata' },
    { name: 'Camila' },
    { name: 'Regina' },
    { name: 'Ximena' },
    { name: 'Fernanda' },
    { name: 'Julieta' },
  ],
  venues: [
    {
      id: 'misa',
      kind: 'religious',
      name: 'Parroquia de Santa Oriana de los Vientos',
      address: 'Calle Giralda 150, Col. Lomas del Alba',
      time: '18:00',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=Calle+Giralda+150+Lomas+del+Alba+Guadalajara+Jalisco',
    },
    {
      id: 'salon',
      kind: 'reception',
      name: 'Salón Casa Órbita',
      address: 'Av. de los Astros 1215, Col. Mirador del Sol',
      time: '20:00',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=Av+de+los+Astros+1215+Mirador+del+Sol+Guadalajara+Jalisco',
    },
  ],
  invitation: {
    tagline: { es: 'Mis XV años', en: 'My quinceañera' },
    message: {
      es: 'Quince veces le he dado la vuelta al sol y el planeta todavía no me marea. En la vuelta quince quiero girar con la gente que más quiero: una misa, un vals y una pista que no descansa hasta el amanecer.',
      en: 'Fifteen times around the sun and the planet still has not made me dizzy. On the fifteenth lap I want to spin with the people I love most: a mass, a waltz and a dance floor that does not rest until dawn.',
    },
  },
  sections: {
    countdown: { enabled: true },
    venues: {
      note: { es: 'A 15 minutos entre sí', en: '15 minutes apart' },
    },
    story: {
      enabled: true,
      heading: { es: 'Gira como *un vinilo.*', en: 'She spins *like a record.*' },
      intro: {
        es: 'Valentina nació una noche de junio y desde entonces tiene prisa. Dispara película de 35 mm, patina los domingos y colecciona discos que sus amigas no han oído jamás. Dice que quince no es una edad: es una vuelta, y hay que bailarla.',
        en: 'Valentina was born on a June night and has been in a hurry ever since. She shoots film, skates on Sundays and collects records her friends have never heard of. She says fifteen is not an age: it is a lap, and it should be danced.',
      },
      milestones: [
        {
          label: 'A1',
          title: {
            es: 'Fotografía análoga, siempre con la misma cámara medio descompuesta',
            en: 'Film photography, always the same half-broken camera',
          },
        },
        {
          label: 'A2',
          title: {
            es: 'Patines los domingos por la mañana',
            en: 'Roller skating on Sunday mornings',
          },
        },
        {
          label: 'A3',
          title: {
            es: 'Vinilos, mientras más raros mejor',
            en: 'Vinyl records, the weirder the better',
          },
        },
      ],
    },
    schedule: {
      enabled: true,
      heading: { es: 'Una noche, *ocho vueltas.*', en: 'One night, *eight laps.*' },
      items: [
        {
          time: '18:00',
          title: { es: 'Misa de acción de gracias', en: 'Thanksgiving mass' },
          detail: {
            es: 'Lleguen diez minutos antes, por favor.',
            en: 'Please arrive ten minutes early.',
          },
          venueId: 'misa',
        },
        {
          time: '19:15',
          title: { es: 'Fotos en el atrio', en: 'Photos in the courtyard' },
          detail: {
            es: 'Primero familia, luego amigos. Veinte minutos, lo prometemos.',
            en: 'Family first, then friends. Twenty minutes, we promise.',
          },
        },
        {
          time: '20:00',
          title: { es: 'Recepción y cóctel', en: 'Reception and cocktails' },
          detail: {
            es: 'Aguas frescas, mocteles y barra para los adultos.',
            en: 'Aguas frescas, mocktails and a bar for the grown-ups.',
          },
          venueId: 'salon',
        },
        {
          time: '21:00',
          title: { es: 'Cena', en: 'Dinner' },
          detail: {
            es: 'Tres tiempos. Opción vegetariana si la pediste al confirmar.',
            en: 'Three courses. Vegetarian option if you told us in your RSVP.',
          },
        },
        {
          time: '22:00',
          title: { es: 'El vals', en: 'The waltz' },
          detail: {
            es: 'Valentina, su papá y seis chambelanes que ensayan desde marzo.',
            en: 'Valentina, her father and six chambelanes who have been rehearsing since March.',
          },
          highlight: true,
        },
        {
          time: '22:30',
          title: { es: 'La sorpresa', en: 'The surprise' },
          detail: {
            es: 'Buen intento. Solo diremos esto: traigan el celular con pila. Ni un minuto antes de las 10:30.',
            en: 'Nice try. All we will say is this: have your phone charged. Not a minute before 10:30.',
          },
          secret: true,
        },
        {
          time: '23:00',
          title: { es: 'Se abre la pista', en: 'The dance floor opens' },
          detail: {
            es: 'Cumbia, pop, reguetón y lo que pidan.',
            en: 'Cumbia, pop, reggaeton and whatever you request.',
          },
        },
        {
          time: '01:30',
          title: { es: 'Tornafiesta', en: 'Late-night chilaquiles' },
          detail: {
            es: 'Chilaquiles para los que sigan de pie.',
            en: 'Chilaquiles for those still standing.',
          },
        },
      ],
    },
    dressCode: {
      enabled: true,
      heading: { es: 'Vístete para *girar.*', en: 'Dress to *spin.*' },
      code: { es: 'Formal de noche', en: 'Evening formal' },
      detail: {
        es: 'El rosa mexicano queda reservado para Valentina. Todo lo demás es suyo.',
        en: 'Mexican pink is reserved for Valentina. Everything else is yours to wear.',
      },
      suggestions: [
        {
          es: 'Largo o midi: vestidos, jumpsuits o conjuntos con movimiento.',
          en: 'Long or midi: dresses, jumpsuits or two-piece sets with movement.',
        },
        {
          es: 'Traje oscuro: la corbata es opcional. Los zapatos para bailar, no.',
          en: 'Dark suit: a tie is optional. Shoes you can dance in are not.',
        },
      ],
      recommendedColors: [
        { hex: '#1A0610', name: { es: 'Negro y tonos profundos', en: 'Black and deep tones' } },
        { hex: '#3A0B20', name: { es: 'Vino', en: 'Wine' } },
        { hex: '#FF4A1C', name: { es: 'Bermellón y naranja', en: 'Vermilion and orange' } },
        {
          hex: '#FFB89E',
          name: { es: 'Durazno, arena, metálicos', en: 'Peach, sand, metallics' },
        },
        { hex: '#F7EDDF', name: { es: 'Crema y marfil', en: 'Cream and ivory' } },
      ],
      avoidColors: [
        {
          hex: '#E4007C',
          name: {
            es: 'Rosa mexicano: reservado para Valentina',
            en: 'Mexican pink: reserved for Valentina',
          },
        },
        { hex: '#FFFFFF', name: { es: 'Blanco total', en: 'All white' } },
        {
          hex: '#3E5C8A',
          name: { es: 'Mezclilla, tenis o gorras', en: 'Denim, sneakers or caps' },
        },
      ],
    },
    gifts: {
      enabled: true,
      heading: { es: 'Lluvia de *sobres.*', en: 'Envelope *shower.*' },
      intro: { es: 'Tu presencia va primero', en: 'Your presence comes first' },
      items: [
        {
          kind: 'cash',
          title: { es: 'Lluvia de sobres', en: 'Envelope shower' },
          detail: {
            es: 'Si quieres regalar algo, habrá un buzón junto a la entrada para sobres con efectivo. Todo va para el primer viaje de Valentina con su cámara.',
            en: 'If you would like to give something, there will be a mailbox by the entrance for cash envelopes. It all goes to Valentina’s first trip with her camera.',
          },
        },
        {
          kind: 'registry',
          title: { es: 'Mesa de regalos', en: 'Gift registry' },
          detail: {
            es: 'Almacenes Aurora · número de evento 150 612. Mesa de muestra: la tienda y el número son ficticios.',
            en: 'Almacenes Aurora · event number 150 612. Sample registry: the store and number are fictional.',
          },
        },
      ],
    },
    music: {
      enabled: true,
      heading: { es: 'Lo que va a *sonar.*', en: 'What will *play.*' },
      // El esquema guarda título y artista sin traducción: van como en la fiesta.
      playlist: [
        { title: 'El vals, con giro al final', artist: 'Primero cuerdas, luego cae el beat' },
        { title: 'Cumbias para las tías', artist: 'Nadie se queda sentado' },
        { title: 'Pop para gritar', artist: 'Las que todos se saben de memoria' },
        { title: 'Reguetón viejito', artist: 'Por petición popular de los primos' },
        {
          title: 'Banda para cerrar',
          artist: 'Con mariachi a la 1:00 a.m. si papá se sale con la suya',
        },
      ],
    },
    notes: {
      enabled: true,
      items: [
        {
          title: { es: '¿Puedo llevar a alguien más?', en: 'Can I bring someone else?' },
          text: {
            es: 'Tu invitación indica cuántos pases tienes reservados. Si necesitas ajustar, escribe a la familia antes del 15 de mayo.',
            en: 'Your invitation shows the number of passes reserved for you. If you need to adjust it, write to the family before May 15.',
          },
        },
        {
          title: { es: '¿Pueden ir niños?', en: 'Are children welcome?' },
          text: {
            es: 'Sí. Habrá mesa infantil y niñera hasta las 11:00 p.m.',
            en: 'Yes. There will be a kids’ table and a babysitter until 11:00 p.m.',
          },
        },
        {
          title: { es: '¿Hay estacionamiento?', en: 'Is there parking?' },
          text: {
            es: 'El salón tiene valet parking incluido. En la parroquia el estacionamiento es en la calle.',
            en: 'The venue has valet parking included. At the church, parking is on the street.',
          },
        },
        {
          title: { es: '¿A qué hora termina?', en: 'What time does it end?' },
          text: {
            es: 'La música se apaga a las 2:00 a.m. Los chilaquiles salen a la 1:30.',
            en: 'The music stops at 2:00 a.m. The chilaquiles come out at 1:30.',
          },
        },
        {
          title: { es: '¿Puedo tomar fotos?', en: 'Can I take photos?' },
          text: {
            es: 'Por favor, y súbelas al álbum compartido para que Valentina vea la fiesta con tus ojos. Durante la misa, celulares en silencio.',
            en: 'Please do, and upload them to the shared album so Valentina can see the party through your eyes. During mass, phones on silent.',
          },
        },
        {
          title: { es: '¿Qué clima hará?', en: 'What will the weather be like?' },
          text: {
            es: 'Junio en Guadalajara es de tardes cálidas y probable lluvia al anochecer. El salón es techado; trae algo ligero para cubrirte.',
            en: 'June in Guadalajara means warm afternoons and a likely evening shower. The venue is indoors; bring a light layer.',
          },
        },
      ],
    },
    closing: { enabled: true },
  },
  rsvp: { enabled: true, deadline: '2027-05-15', askDiet: true, askMessage: true },
  appearance: { palette: 'fucsia' },
};

const guests: SampleGuest[] = [
  {
    id: 'familia-garcia',
    name: 'Familia García',
    passes: 5,
    note: {
      es: 'Los cinco tienen lugar en la mesa 4, pegadita a la pista.',
      en: 'All five of you are at table 4, right next to the dance floor.',
    },
  },
  {
    id: 'padrinos-ortiz',
    name: 'Padrinos Ortiz',
    passes: 2,
    note: {
      es: 'Lucía y Ernesto: gracias por estar en cada una de mis quince vueltas.',
      en: 'Lucía and Ernesto: thank you for being there on every one of my fifteen laps.',
    },
  },
  {
    id: 'chambelanes',
    name: 'Chambelanes',
    passes: 6,
    note: {
      es: 'Ensayo general el viernes 11 a las 5:00 p.m. en el salón. Sin pretextos.',
      en: 'Dress rehearsal on Friday the 11th at 5:00 p.m. at the venue. No excuses.',
    },
  },
  {
    id: 'the-johnsons',
    name: 'The Johnsons',
    passes: 3,
    locale: 'en',
    note: {
      es: 'Su mesa tiene anfitriona bilingüe. Los esperamos con mucho cariño.',
      en: 'Your table has a bilingual host. We cannot wait to see you in Guadalajara.',
    },
  },
  {
    id: 'tia-carmen',
    name: 'Tía Carmen',
    passes: 1,
    note: {
      es: 'Tu lugar está en la mesa de honor, junto a los padrinos.',
      en: 'Your seat is at the head table, next to the godparents.',
    },
  },
];

/**
 * La misma fiesta contada como Sweet 16: cambia el tipo de evento y los textos
 * de la anfitriona que nombran la edad. Lo demás (lugares, itinerario, corte)
 * es igual. La demo la muestra en `/demo/<idioma>/quince-vueltas/<pieza>/sweet16`.
 */
const sweet16Data: EventDataInput = {
  ...data,
  type: 'sweet16',
  title: { es: 'Sweet 16 de Valentina', en: 'Valentina’s Sweet 16' },
  invitation: {
    ...data.invitation,
    tagline: { es: 'Mi Sweet 16', en: 'My Sweet 16' },
    message: {
      es: 'Dieciséis veces le he dado la vuelta al sol y el planeta todavía no me marea. En la vuelta dieciséis quiero girar con la gente que más quiero: una misa, un vals y una pista que no descansa hasta el amanecer.',
      en: 'Sixteen times around the sun and the planet still has not made me dizzy. On the sixteenth lap I want to spin with the people I love most: a mass, a waltz and a dance floor that does not rest until dawn.',
    },
  },
  sections: {
    ...data.sections,
    story: {
      ...data.sections?.story,
      intro: {
        es: 'Valentina nació una noche de junio y desde entonces tiene prisa. Dispara película de 35 mm, patina los domingos y colecciona discos que sus amigas no han oído jamás. Dice que dieciséis no es una edad: es una vuelta, y hay que bailarla.',
        en: 'Valentina was born on a June night and has been in a hurry ever since. She shoots film, skates on Sundays and collects records her friends have never heard of. She says sixteen is not an age: it is a lap, and it should be danced.',
      },
    },
  },
};

const sweet16Guests: SampleGuest[] = guests.map((guest) =>
  guest.id === 'padrinos-ortiz'
    ? {
        ...guest,
        note: {
          es: 'Lucía y Ernesto: gracias por estar en cada una de mis dieciséis vueltas.',
          en: 'Lucía and Ernesto: thank you for being there on every one of my sixteen laps.',
        },
      }
    : guest,
);

export const sample: CollectionSample = {
  data,
  guests,
  variants: { sweet16: { data: sweet16Data, guests: sweet16Guests } },
};
