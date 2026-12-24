import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Jardín Nocturno: una boda de noche en un jardín. Todo es
 * ficticio (personas, lugares y direcciones) y va en español e inglés. Los
 * espacios de fotos quedan vacíos a propósito: son opcionales y la colección
 * pinta sus propias láminas. Los textos tienen voz: frases cortas, alguna sola.
 */
export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Renata & Julián', en: 'Renata & Julián' },
    date: '2027-11-13',
    time: '18:00',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'Santa Lucía del Encinar, México', en: 'Santa Lucía del Encinar, Mexico' },
    protagonists: [
      { name: 'Renata', lastName: 'Aldama Ríos' },
      { name: 'Julián', lastName: 'Ferrer Luna' },
    ],
    parents: [
      {
        name: 'Elisa Ríos y Marcos Aldama',
        role: { es: 'Padres de la novia', en: 'Parents of the bride' },
      },
      {
        name: 'Carmen Luna y Andrés Ferrer',
        role: { es: 'Padres del novio', en: 'Parents of the groom' },
      },
    ],
    godparents: [
      { name: 'Paulina Aldama', role: { es: 'Madrina de lazo', en: 'Lasso godmother' } },
      { name: 'Ignacio Ferrer', role: { es: 'Padrino de anillos', en: 'Ring godfather' } },
    ],
    venues: [
      {
        id: 'ceremonia',
        kind: 'religious',
        name: 'Capilla del Encinar',
        address: 'Camino de los Encinos 14, Santa Lucía del Encinar',
        time: '18:00',
        mapUrl: 'https://maps.example.com/capilla-del-encinar',
      },
      {
        id: 'recepcion',
        kind: 'reception',
        name: 'Jardín de los Faroles',
        address: 'Calzada de las Jacarandas s/n, Santa Lucía del Encinar',
        time: '19:30',
        mapUrl: 'https://maps.example.com/jardin-de-los-faroles',
        note: {
          es: 'Diez minutos a pie desde la capilla. Solo sigue la luz.',
          en: 'Ten minutes on foot from the chapel. Just follow the light.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: "We're getting married" },
      message: {
        es: 'Una sola noche. Árboles, faroles y la gente que queremos. Sin ti no estaría completa.',
        en: 'One night only. Trees, lanterns and the people we love. It would not be complete without you.',
      },
    },
    site: {
      intro: {
        es: 'Nos casamos al caer el sol. Después, cena bajo los árboles. Lo demás está aquí abajo.',
        en: 'We marry as the sun goes down. Then, dinner under the trees. The rest is right below.',
      },
    },
    sections: {
      countdown: { enabled: true },
      story: {
        enabled: true,
        intro: {
          es: 'Cuatro noches que nos trajeron hasta aquí.',
          en: 'Four nights that brought us here.',
        },
        milestones: [
          {
            label: '2019',
            title: { es: 'Una terraza y una tormenta', en: 'A terrace and a storm' },
            text: {
              es: 'Esperábamos a que dejara de llover. No dejó. Nos corrieron al cerrar.',
              en: 'We were waiting for the rain to stop. It never did. They closed the place around us.',
            },
          },
          {
            label: '2021',
            title: { es: 'El primer jardín', en: 'The first garden' },
            text: {
              es: 'Un balcón diminuto. Demasiadas macetas. Ninguna se murió.',
              en: 'A tiny balcony. Too many pots. Not one of them died.',
            },
          },
          {
            label: '2025',
            title: { es: 'La pregunta', en: 'The question' },
            text: {
              es: 'De noche, en un bosque, con una linterna casi sin pila. Dijo que sí a media frase.',
              en: 'At night, in a forest, with a flashlight on its last battery. She said yes mid-sentence.',
            },
          },
          {
            label: '2027',
            title: { es: 'Esta noche', en: 'Tonight' },
            text: {
              es: 'Falta alguien. Tú.',
              en: 'Someone is missing. You.',
            },
          },
        ],
      },
      schedule: {
        enabled: true,
        items: [
          { time: '18:00', title: { es: 'Ceremonia', en: 'Ceremony' }, venueId: 'ceremonia' },
          {
            time: '19:30',
            title: { es: 'Coctel en el jardín', en: 'Cocktails in the garden' },
            venueId: 'recepcion',
          },
          {
            time: '20:30',
            title: { es: 'Cena bajo los árboles', en: 'Dinner under the trees' },
            detail: {
              es: 'Tres tiempos y sobremesa larga.',
              en: 'Three courses and a long toast.',
            },
          },
          {
            time: '22:00',
            title: { es: 'Primer baile', en: 'First dance' },
            highlight: true,
          },
          { time: '01:00', title: { es: 'Antojitos de medianoche', en: 'Midnight snacks' } },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal de noche', en: 'Evening formal' },
        detail: {
          es: 'Es jardín y de noche refresca. Algo para cubrirte, y zapatos que aguanten el pasto.',
          en: 'It is a garden and nights get cool. Bring a wrap, and shoes that can take the grass.',
        },
        suggestions: [
          { es: 'Telas con caída', en: 'Flowing fabrics' },
          { es: 'Tacón ancho o plataforma', en: 'Block heels or wedges' },
        ],
        recommendedColors: [
          { hex: '#2F4A3A', name: { es: 'Verde bosque', en: 'Forest green' } },
          { hex: '#7A1F3D', name: { es: 'Vino', en: 'Wine' } },
          { hex: '#C8A95A', name: { es: 'Oro viejo', en: 'Antique gold' } },
          { hex: '#1A2340', name: { es: 'Azul noche', en: 'Midnight blue' } },
        ],
        avoidColors: [{ hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } }],
      },
      gifts: {
        enabled: true,
        intro: {
          es: 'Con que vengas, basta. Si insistes, hay dos caminos.',
          en: 'Showing up is plenty. If you insist, there are two ways.',
        },
        items: [
          {
            kind: 'registry',
            title: { es: 'Mesa de regalos', en: 'Gift registry' },
            detail: {
              es: 'Búscanos como «Renata y Julián». Evento 50318274.',
              en: 'Look us up as “Renata & Julián”. Event 50318274.',
            },
            url: 'https://regalos.example.com/renata-y-julian',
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
          es: 'Dos casas cerca del jardín. Di que vas a la boda.',
          en: 'Two houses near the garden. Tell them you are with the wedding.',
        },
        items: [
          {
            name: 'Posada del Encinar',
            detail: { es: 'A cinco minutos a pie.', en: 'A five-minute walk away.' },
            code: 'JARDIN27',
            url: 'https://hospedaje.example.com/posada-del-encinar',
          },
          {
            name: 'Casa Jacaranda',
            detail: {
              es: 'Con transporte a la recepción.',
              en: 'With a shuttle to the reception.',
            },
            url: 'https://hospedaje.example.com/casa-jacaranda',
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
              es: 'Hay estacionamiento con valet en la entrada del jardín.',
              en: 'There is valet parking at the garden entrance.',
            },
          },
        ],
      },
      gallery: { enabled: true },
      closing: {
        enabled: true,
        message: {
          es: 'Llega cuando se enciendan los faroles. Nosotros ponemos la noche.',
          en: 'Come when the lanterns light up. We will bring the night.',
        },
        signature: { es: 'Renata y Julián', en: 'Renata and Julián' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-10-15' },
    appearance: { palette: 'bosque-oro' },
  },
  guests: [
    {
      id: 'familia-ortega',
      name: 'Familia Ortega',
      passes: 4,
      note: {
        es: 'Les guardamos la mesa junto a la pista.',
        en: 'We saved you the table next to the dance floor.',
      },
    },
    { id: 'abril', name: 'Abril', passes: 1 },
    { id: 'the-bennetts', name: 'The Bennetts', passes: 2, locale: 'en' },
  ],
};
