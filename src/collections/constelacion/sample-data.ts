import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Constelación: una boda de noche junto a un observatorio. Todo es
 * ficticio (personas, lugares y direcciones) y va en español e inglés. Los
 * espacios de fotos quedan vacíos a propósito: son opcionales y la colección
 * pinta sus propias láminas del cielo.
 */
export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Vera & Santiago', en: 'Vera & Santiago' },
    date: '2027-12-11',
    time: '19:00',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'San Isidro del Mirador, México', en: 'San Isidro del Mirador, Mexico' },
    protagonists: [
      { name: 'Vera', lastName: 'Montiel Arce' },
      { name: 'Santiago', lastName: 'Bravo Solís' },
    ],
    parents: [
      {
        name: 'Irene Arce y Gabriel Montiel',
        role: { es: 'Padres de la novia', en: 'Parents of the bride' },
      },
      {
        name: 'Lourdes Solís y Hernán Bravo',
        role: { es: 'Padres del novio', en: 'Parents of the groom' },
      },
    ],
    godparents: [
      { name: 'Regina Montiel', role: { es: 'Madrina de lazo', en: 'Lasso godmother' } },
      { name: 'Emilio Bravo', role: { es: 'Padrino de anillos', en: 'Ring godfather' } },
    ],
    venues: [
      {
        id: 'ceremonia',
        kind: 'religious',
        name: 'Capilla del Mirador',
        address: 'Camino del Observatorio 8, San Isidro del Mirador',
        time: '19:00',
        mapUrl: 'https://maps.example.com/capilla-del-mirador',
      },
      {
        id: 'recepcion',
        kind: 'reception',
        name: 'Hacienda Cielo Abierto',
        address: 'Loma de las Perseidas s/n, San Isidro del Mirador',
        time: '20:00',
        mapUrl: 'https://maps.example.com/hacienda-cielo-abierto',
        note: {
          es: 'A diez minutos de la capilla, loma arriba. Habrá transporte de ida y vuelta.',
          en: 'Ten minutes uphill from the chapel. There will be a shuttle both ways.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: "We're getting married" },
      message: {
        es: 'Nos conocimos mirando el cielo y bajo el cielo nos queremos casar. Queremos que esa noche estés con nosotros.',
        en: 'We met looking up at the sky, and under the sky is where we want to get married. We want you there with us that night.',
      },
    },
    site: {
      intro: {
        es: 'Una ceremonia al caer la noche y una cena a cielo abierto, lejos de las luces de la ciudad. Aquí está todo lo que necesitas para acompañarnos.',
        en: 'A ceremony at nightfall and dinner under the open sky, far from the city lights. Here is everything you need to join us.',
      },
    },
    sections: {
      countdown: { enabled: true },
      story: {
        enabled: true,
        intro: {
          es: 'Cuatro noches que nos trajeron hasta aquí, una estrella cada una.',
          en: 'Four nights that brought us here, one star each.',
        },
        milestones: [
          {
            label: '2019',
            title: { es: 'Una lluvia de estrellas', en: 'A meteor shower' },
            text: {
              es: 'Nos conocimos en una azotea, esperando las Perseidas. Vimos tres estrellas fugaces y platicamos hasta el amanecer.',
              en: 'We met on a rooftop, waiting for the Perseids. We saw three shooting stars and talked until sunrise.',
            },
          },
          {
            label: '2021',
            title: { es: 'El primer telescopio', en: 'The first telescope' },
            text: {
              es: 'Un departamento diminuto y un telescopio de segunda mano que ocupaba media sala.',
              en: 'A tiny apartment and a second-hand telescope that took up half the living room.',
            },
          },
          {
            label: '2025',
            title: { es: 'La pregunta', en: 'The question' },
            text: {
              es: 'Fue en el desierto, en la noche más oscura del año. Dijo que sí antes de que terminara la frase.',
              en: 'It was in the desert, on the darkest night of the year. She said yes before the sentence was over.',
            },
          },
          {
            label: '2027',
            title: { es: 'Esta noche', en: 'Tonight' },
            text: {
              es: 'Y ahora queremos celebrarlo contigo.',
              en: 'And now we want to celebrate it with you.',
            },
          },
        ],
      },
      schedule: {
        enabled: true,
        items: [
          { time: '19:00', title: { es: 'Ceremonia', en: 'Ceremony' }, venueId: 'ceremonia' },
          {
            time: '20:00',
            title: { es: 'Coctel al anochecer', en: 'Cocktails at dusk' },
            venueId: 'recepcion',
          },
          {
            time: '21:00',
            title: { es: 'Cena a cielo abierto', en: 'Dinner under the open sky' },
            detail: {
              es: 'Tres tiempos y, después, telescopios en la terraza.',
              en: 'Three courses and, afterwards, telescopes on the terrace.',
            },
          },
          {
            time: '22:30',
            title: { es: 'Primer baile', en: 'First dance' },
            highlight: true,
          },
          {
            time: '01:00',
            title: { es: 'Antojitos y estrellas fugaces', en: 'Late snacks and shooting stars' },
          },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal de noche', en: 'Evening formal' },
        detail: {
          es: 'La cena es al aire libre y en la loma refresca: trae algo para cubrirte y zapato cómodo.',
          en: 'Dinner is outdoors and it gets cool on the hill: bring a wrap and comfortable shoes.',
        },
        suggestions: [
          { es: 'Telas con caída', en: 'Flowing fabrics' },
          { es: 'Tacón ancho o plataforma', en: 'Block heels or wedges' },
        ],
        recommendedColors: [
          { hex: '#1A2340', name: { es: 'Azul medianoche', en: 'Midnight blue' } },
          { hex: '#6C7A99', name: { es: 'Azul polvo', en: 'Dusty blue' } },
          { hex: '#D4B46A', name: { es: 'Oro', en: 'Gold' } },
          { hex: '#C5CCD6', name: { es: 'Plata', en: 'Silver' } },
        ],
        avoidColors: [{ hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } }],
      },
      gifts: {
        enabled: true,
        intro: {
          es: 'Tu compañía es el mejor regalo. Si quieres tener un detalle, aquí hay dos opciones.',
          en: 'Having you there is the best gift. If you would like to give something, here are two options.',
        },
        items: [
          {
            kind: 'registry',
            title: { es: 'Mesa de regalos', en: 'Gift registry' },
            detail: { es: 'Evento 0000000', en: 'Event 0000000' },
            url: 'https://regalos.example.com/vera-y-santiago',
          },
          {
            kind: 'cash',
            title: { es: 'Luna de miel', en: 'Honeymoon fund' },
            detail: {
              es: 'Habrá un buzón de sobres en la recepción.',
              en: 'There will be an envelope box at the reception.',
            },
          },
        ],
      },
      lodging: {
        enabled: true,
        intro: {
          es: 'Dos lugares cerca de la hacienda con tarifa especial para la boda.',
          en: 'Two places near the hacienda with a special rate for the wedding.',
        },
        items: [
          {
            name: 'Posada del Mirador',
            detail: { es: 'A cinco minutos de la capilla.', en: 'Five minutes from the chapel.' },
            code: 'CIELO27',
            url: 'https://hospedaje.example.com/posada-del-mirador',
          },
          {
            name: 'Casa Perseidas',
            detail: {
              es: 'Con transporte a la recepción.',
              en: 'With a shuttle to the reception.',
            },
            url: 'https://hospedaje.example.com/casa-perseidas',
          },
        ],
      },
      notes: {
        enabled: true,
        items: [
          {
            title: { es: 'Solo adultos', en: 'Adults only' },
            text: {
              es: 'Queremos que disfrutes la noche sin pendientes: la celebración es solo para adultos.',
              en: 'We want you to enjoy the night with no worries: this is an adults-only celebration.',
            },
          },
          {
            title: { es: 'Estacionamiento', en: 'Parking' },
            text: {
              es: 'Hay estacionamiento con valet en la entrada de la hacienda.',
              en: 'There is valet parking at the hacienda entrance.',
            },
          },
        ],
      },
      closing: {
        enabled: true,
        message: {
          es: 'Gracias por ser parte de nuestra historia. Te esperamos cuando salga la primera estrella.',
          en: 'Thank you for being part of our story. We will be waiting when the first star comes out.',
        },
        signature: { es: 'Vera y Santiago', en: 'Vera and Santiago' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-11-12' },
    appearance: { palette: 'medianoche-oro' },
  },
  guests: [
    {
      id: 'familia-ortega',
      name: 'Familia Ortega',
      passes: 4,
      note: {
        es: 'Les guardamos la mesa con la mejor vista del cielo.',
        en: 'We saved you the table with the best view of the sky.',
      },
    },
    { id: 'abril', name: 'Abril', passes: 1 },
    { id: 'the-bennetts', name: 'The Bennetts', passes: 2, locale: 'en' },
  ],
};
