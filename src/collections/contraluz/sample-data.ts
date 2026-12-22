import type { CollectionSample } from '../_contract/types';

/**
 * Datos de ejemplo de Contraluz: los mismos de la demo original (personas y
 * lugares ficticios), en español e inglés. Llenan todas las secciones que la
 * colección sabe pintar; lo que no aparezca aquí no se prueba.
 *
 * Los asteriscos marcan el énfasis de un título (`*misma luz*` se pinta en
 * cursiva). Si un título no los trae, la colección resalta la última palabra.
 */

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const sample: CollectionSample = {
  data: {
    type: 'wedding',
    title: { es: 'Sofía & Mateo', en: 'Sofía & Mateo' },
    date: '2027-04-17',
    time: '17:00',
    timeZone: 'America/Mexico_City',
    locales: ['es', 'en'],
    primaryLocale: 'es',
    country: 'MX',
    place: { es: 'Valle de Bravo, Estado de México', en: 'Valle de Bravo, State of Mexico' },
    protagonists: [{ name: 'Sofía' }, { name: 'Mateo' }],
    venues: [
      {
        id: 'capilla',
        kind: 'religious',
        name: 'Capilla del Mirador de los Oyameles',
        address:
          'Camino al Mirador km 3.5, Rincón de los Oyameles, Valle de Bravo, Estado de México',
        time: '17:00',
        mapUrl: mapSearch('Capilla del Mirador de los Oyameles, Valle de Bravo, Estado de México'),
        note: {
          es: 'Llegada sugerida: 30 minutos antes. El sol se pone detrás del altar.',
          en: 'Please arrive 30 minutes early. The sun sets behind the altar.',
        },
      },
      {
        id: 'hacienda',
        kind: 'reception',
        name: 'Hacienda Tres Brumas',
        address:
          'Camino Real a Tres Brumas s/n, San Mateo del Lago, Valle de Bravo, Estado de México',
        time: '19:00',
        mapUrl: mapSearch('Hacienda Tres Brumas, Valle de Bravo, Estado de México'),
        note: {
          es: 'Cena, vals y fiesta hasta que regrese la bruma.',
          en: 'Dinner, first dance and a party until the mist comes back.',
        },
      },
    ],
    invitation: {
      tagline: { es: 'Nos casamos', en: 'We’re getting married' },
      message: {
        es: 'Hay tardes que se quedan a vivir en la memoria. La nuestra no estaría completa sin quienes más queremos, y por eso guardamos un lugar con este nombre:',
        en: 'Some evenings stay to live in memory. Ours would not be complete without the people we love most, so we saved a place under this name:',
      },
    },
    site: {
      intro: {
        es: 'Un sábado de abril, un lago y la hora en que todo se vuelve dorado. Aquí está lo necesario para llegar.',
        en: 'A Saturday in April, a lake, and the hour when everything turns to gold. Here is all you need to be there.',
      },
    },
    sections: {
      countdown: { enabled: true },
      venues: {
        heading: { es: 'Dos lugares, *un lago*', en: 'Two places, *one lake*' },
        note: {
          es: 'Habrá camionetas entre la capilla y la hacienda desde las 6:30 p.m. Hay estacionamiento en ambos lugares. Los lugares son ficticios, así que el mapa abre una búsqueda por texto.',
          en: 'Shuttles run between the chapel and the hacienda from 6:30 p.m. Parking is available at both places. The places are fictional, so the map opens a text search.',
        },
      },
      story: {
        enabled: true,
        heading: {
          es: 'Ocho años persiguiendo la *misma luz*',
          en: 'Eight years chasing the *same light*',
        },
        milestones: [
          {
            label: '2019',
            title: { es: 'Un café que duró seis horas', en: 'A coffee that lasted six hours' },
            text: {
              es: 'Coyoacán, un martes. Sofía llegó tarde; Mateo ya había pedido dos cafés. Cerraron el lugar hablando de películas que ninguno había visto completas.',
              en: 'Coyoacán, a Tuesday. Sofía arrived late; Mateo had already ordered two coffees. They closed the place talking about movies neither of them had finished.',
            },
          },
          {
            label: '2021',
            title: { es: 'Oaxaca bajo la lluvia', en: 'Oaxaca in the rain' },
            text: {
              es: 'El primer viaje juntos. Un paraguas para dos, un mapa mojado y la certeza de que perderse acompañados también es llegar.',
              en: 'The first trip together. One umbrella for two, a soaked map, and the certainty that getting lost in good company is also a way of arriving.',
            },
          },
          {
            label: '2023',
            title: {
              es: 'Una casa con demasiadas plantas',
              en: 'A home with too many plants',
            },
            text: {
              es: 'Se mudaron a un departamento con poca luz y lo llenaron de helechos. Aprendieron que querer también es regar lo del otro.',
              en: 'They moved into an apartment with poor light and filled it with ferns. They learned that love is also watering what belongs to the other.',
            },
          },
          {
            label: '2025',
            title: { es: 'La pregunta, frente al lago', en: 'The question, by the lake' },
            text: {
              es: 'Valle de Bravo, al atardecer. Mateo ensayó el discurso toda la semana y olvidó cada palabra. Sofía dijo que sí antes de que terminara.',
              en: 'Valle de Bravo at sunset. Mateo rehearsed the speech all week and forgot every word. Sofía said yes before he finished.',
            },
          },
          {
            label: '2027',
            title: { es: 'Y ahora, ustedes', en: 'And now, all of you' },
            text: {
              es: 'El 17 de abril volvemos al mismo lago, a la misma hora, con la gente que queremos. Falta lo más importante: que estén ahí.',
              en: 'On April 17 we return to the same lake, at the same hour, with the people we love. Only the most important part is missing: having you there.',
            },
          },
        ],
      },
      schedule: {
        enabled: true,
        heading: { es: 'El día, *hora por hora*', en: 'The day, *hour by hour*' },
        items: [
          {
            time: '16:30',
            title: { es: 'Bienvenida', en: 'Welcome' },
            detail: {
              es: 'Agua de jamaica, abanicos y el lago de fondo. Hay tiempo para encontrar lugar con calma.',
              en: 'Hibiscus water, hand fans and the lake in the background. Plenty of time to find a seat.',
            },
          },
          {
            time: '17:00',
            title: { es: 'Ceremonia', en: 'Ceremony' },
            detail: {
              es: 'En la capilla del mirador, con el sol poniéndose detrás del altar.',
              en: 'At the chapel on the lookout, with the sun going down behind the altar.',
            },
            venueId: 'capilla',
          },
          {
            time: '18:15',
            title: { es: 'Cóctel al atardecer', en: 'Sunset cocktails' },
            detail: {
              es: 'Mezcal, trío de cuerdas y la mejor luz del día para las fotos.',
              en: 'Mezcal, a string trio and the best light of the day for photos.',
            },
          },
          {
            time: '19:00',
            title: { es: 'Recepción y cena', en: 'Reception and dinner' },
            detail: {
              es: 'Traslado corto a la hacienda. Cena de tres tiempos bajo los fresnos.',
              en: 'A short ride to the hacienda. Three-course dinner under the ash trees.',
            },
            venueId: 'hacienda',
          },
          {
            time: '21:00',
            title: { es: 'Vals', en: 'First dance' },
            detail: {
              es: 'El primer baile. Después, la pista es de todos.',
              en: 'The first dance. After that, the floor belongs to everyone.',
            },
          },
          {
            time: '21:30',
            title: { es: 'Fiesta', en: 'Party' },
            detail: {
              es: 'Banda en vivo y DJ. Habrá pantuflas para quien las necesite.',
              en: 'Live band and DJ. There will be slippers for anyone who needs them.',
            },
          },
          {
            time: '01:00',
            title: { es: 'Tornaboda', en: 'Late-night bites' },
            detail: {
              es: 'Chilaquiles, café de olla y los últimos abrazos.',
              en: 'Chilaquiles, spiced coffee and the last hugs of the night.',
            },
          },
        ],
      },
      dressCode: {
        enabled: true,
        code: { es: 'Formal de jardín', en: 'Garden formal' },
        detail: {
          es: 'Elegante, con los pies en el pasto. La noche baja a 10 °C: conviene traer saco, chal o rebozo.',
          en: 'Elegant, with your feet on the grass. The night drops to 10 °C: bring a jacket, shawl or rebozo.',
        },
        suggestions: [
          {
            es: 'Vestido largo o midi. Tacón ancho o plataforma: hay jardín y empedrado.',
            en: 'Long or midi dress. Block heels or platforms: there is lawn and cobblestone.',
          },
          {
            es: 'Traje completo. Corbata opcional. El lino y la lana funcionan igual de bien.',
            en: 'Full suit. Tie optional. Linen and wool both work.',
          },
        ],
        recommendedColors: [
          { hex: '#1D362C', name: { es: 'Pino', en: 'Pine' } },
          { hex: '#4F7F86', name: { es: 'Lago', en: 'Lake' } },
          { hex: '#C98A6B', name: { es: 'Barro', en: 'Clay' } },
          { hex: '#6E4B5E', name: { es: 'Ciruela', en: 'Plum' } },
          { hex: '#D8B45A', name: { es: 'Mostaza', en: 'Mustard' } },
        ],
        avoidColors: [
          { hex: '#FFFFFF', name: { es: 'Blanco', en: 'White' } },
          { hex: '#F2EBDD', name: { es: 'Marfil', en: 'Ivory' } },
        ],
      },
      lodging: {
        enabled: true,
        heading: { es: 'Quédense el *fin de semana*', en: 'Stay for the *weekend*' },
        items: [
          {
            name: 'Casa Niebla Alta',
            detail: {
              es: 'Hotel boutique con chimeneas. A 5 minutos de la hacienda. 15% de descuento hasta el 15 de marzo.',
              en: 'Boutique hotel with fireplaces. 5 minutes from the hacienda. 15% off until March 15.',
            },
            code: 'SOFIAYMATEO',
            url: mapSearch('Casa Niebla Alta, Valle de Bravo'),
          },
          {
            name: 'Posada El Velero Dormido',
            detail: {
              es: 'En el centro, frente al embarcadero. A 15 minutos de la capilla. De aquí salen las camionetas.',
              en: 'In the center of town, facing the pier. 15 minutes from the chapel. The shuttles leave from here.',
            },
            url: mapSearch('Posada El Velero Dormido, Valle de Bravo'),
          },
          {
            name: 'Refugio Cumbre Oyamel',
            detail: {
              es: 'Cabañas en el bosque para grupos de cuatro a seis. A 12 minutos. Ideal para familias.',
              en: 'Cabins in the forest for groups of four to six. 12 minutes away. Ideal for families.',
            },
            url: mapSearch('Refugio Cumbre Oyamel, Valle de Bravo'),
          },
        ],
      },
      gifts: {
        enabled: true,
        heading: { es: 'Su presencia es *el regalo*', en: 'Your presence is *the gift*' },
        intro: {
          es: 'Si aun así quieren regalarnos algo, estas son las opciones. Los números de evento son de muestra.',
          en: 'If you would still like to give something, these are the options. The event numbers are samples.',
        },
        items: [
          {
            kind: 'registry',
            title: { es: 'Liverpool', en: 'Liverpool' },
            detail: { es: 'Evento 51234567', en: 'Event 51234567' },
            url: 'https://mesaderegalos.liverpool.com.mx/',
          },
          {
            kind: 'registry',
            title: { es: 'Amazon', en: 'Amazon' },
            detail: { es: 'Lista: Sofía y Mateo', en: 'List: Sofía and Mateo' },
            url: 'https://www.amazon.com.mx/wedding',
          },
          {
            kind: 'cash',
            title: { es: 'Sobres', en: 'Envelopes' },
            detail: {
              es: 'Habrá un buzón junto al libro de firmas',
              en: 'A box will be next to the guest book',
            },
          },
        ],
      },
      notes: {
        enabled: true,
        heading: { es: 'Preguntas *frecuentes*', en: 'Frequent *questions*' },
        items: [
          {
            title: { es: '¿Puedo llevar acompañante?', en: 'Can I bring a plus-one?' },
            text: {
              es: 'Cada invitación indica los lugares reservados. Si hace falta un ajuste, cuéntanos al confirmar.',
              en: 'Each invitation shows the number of seats reserved. If you need a change, tell us when you RSVP.',
            },
          },
          {
            title: { es: '¿Es un evento con niños?', en: 'Are children invited?' },
            text: {
              es: 'Queremos mucho a los pequeños, pero esta vez la celebración es solo para adultos.',
              en: 'We love the little ones, but this time the celebration is for adults only.',
            },
          },
          {
            title: { es: '¿Cómo estará el clima?', en: 'What will the weather be like?' },
            text: {
              es: 'Abril en Valle de Bravo: tardes de unos 24 °C y noches de unos 10 °C. El cóctel es al aire libre.',
              en: 'April in Valle de Bravo: afternoons around 24 °C and nights around 10 °C. Cocktails are outdoors.',
            },
          },
          {
            title: {
              es: '¿Hay estacionamiento y transporte?',
              en: 'Is there parking and transport?',
            },
            text: {
              es: 'Sí, en ambos lugares. Habrá camionetas entre la capilla y la hacienda, y de regreso al centro a la 1:00 y a las 2:30 a.m.',
              en: 'Yes, at both places. Shuttles run between the chapel and the hacienda, and back to the center of town at 1:00 and 2:30 a.m.',
            },
          },
          {
            title: { es: '¿Puedo tomar fotos?', en: 'Can I take photos?' },
            text: {
              es: 'Durante la ceremonia, mejor guardar el teléfono: queremos verles la cara. Después, todo va al álbum compartido.',
              en: 'During the ceremony, please put the phone away: we want to see your face. Afterwards, upload everything to the shared album.',
            },
          },
          {
            title: { es: '¿Hasta cuándo puedo confirmar?', en: 'Until when can I RSVP?' },
            text: {
              es: 'Hasta el 1 de marzo de 2027, desde la invitación personal.',
              en: 'Until March 1, 2027, from your personal invitation.',
            },
          },
        ],
      },
      closing: {
        enabled: true,
        message: { es: 'Nos vemos en el lago', en: 'See you by the lake' },
      },
    },
    rsvp: { enabled: true, deadline: '2027-03-01' },
    appearance: { palette: 'atardecer' },
  },
  guests: [
    { id: 'familia-rodriguez', name: 'Familia Rodríguez', passes: 4 },
    { id: 'ana-y-luis', name: 'Ana y Luis', passes: 2 },
    {
      id: 'tia-carmen',
      name: 'Tía Carmen',
      passes: 1,
      note: {
        es: 'Tía: tu lugar es en la primera fila, junto a la abuela.',
        en: 'Auntie: your seat is in the front row, next to Grandma.',
      },
    },
    { id: 'the-millers', name: 'The Millers', passes: 2, locale: 'en' },
  ],
};
