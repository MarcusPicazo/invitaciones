import { brand } from '@/config/brand';

import type { LegalContent } from './types';

/**
 * Aviso de privacidad (borrador).
 *
 * El español está pensado para la ley mexicana de protección de datos
 * personales en posesión de particulares. Debe revisarlo un abogado antes de
 * vender (ver `docs/LANZAMIENTO.md` cuando exista).
 */
export const privacy: LegalContent = {
  updated: '2026-12-22',
  documents: {
    es: {
      intro: `Este aviso explica qué datos personales trata ${brand.name}, para qué los usa y cómo puedes ejercer tus derechos. Lo escribimos para que se entienda.`,
      sections: [
        {
          heading: 'Quién es responsable de tus datos',
          paragraphs: [
            `${brand.name} es responsable del tratamiento de los datos personales que se describen en este aviso. Para cualquier tema de privacidad escríbenos a ${brand.contactEmail}.`,
          ],
        },
        {
          heading: 'Qué datos tratamos',
          list: [
            'De quien organiza un evento (anfitrión): nombre, correo electrónico, país y los datos del evento que captura (nombres, fecha, lugares, fotos y textos).',
            'De los invitados, capturados por el anfitrión: nombre, correo o teléfono y número de pases.',
            'De los invitados, cuando responden: si asisten, cuántas personas, restricciones de alimentación y el mensaje que quieran dejar.',
            'Fotos y videos que los invitados suben al álbum del evento.',
            'Datos de pago: los procesa un proveedor de pagos. Nosotros no guardamos números de tarjeta.',
            'Datos técnicos mínimos para que el servicio funcione y sea seguro, como la fecha de apertura de una invitación.',
          ],
        },
        {
          heading: 'Para qué los usamos',
          list: [
            'Crear y mostrar la invitación, la página del evento y el álbum.',
            'Enviar la invitación a cada invitado y registrar su confirmación.',
            'Cobrar el plan elegido y dar soporte.',
            'Cuidar la seguridad del servicio y prevenir abusos.',
          ],
          paragraphs: [
            'No usamos los datos de los invitados para publicidad, no los vendemos y no los compartimos con terceros para fines propios de esos terceros.',
          ],
        },
        {
          heading: 'Datos de invitados',
          paragraphs: [
            'El anfitrión es quien decide a quién invita y nos comparte los datos de contacto. Al cargar su lista confirma que tiene permiso de esas personas para compartirlos y que solo se usarán para su evento.',
            'Si recibiste una invitación y quieres que borremos tus datos, usa el enlace que aparece en la invitación o en el correo, o escríbenos.',
          ],
        },
        {
          heading: 'Cuánto tiempo los guardamos',
          list: [
            'Datos de invitados: se eliminan de forma automática 90 días después de la fecha del evento. Solo se conservan los totales (por ejemplo, cuántas personas confirmaron), sin nombres ni contactos.',
            'Fotos y videos del álbum: se borran al terminar el periodo del plan contratado.',
            'Cuenta del anfitrión: mientras la cuenta exista. El anfitrión puede borrar un invitado, un evento o su cuenta en cualquier momento.',
          ],
          paragraphs: [
            'Siete días antes del borrado automático avisamos al anfitrión por correo para que pueda exportar su lista.',
          ],
        },
        {
          heading: 'Menores de edad',
          paragraphs: [
            'En celebraciones como los XV años participan menores de edad. Por eso el álbum nunca es público ni aparece en buscadores, y las fotos pasan por la aprobación del anfitrión antes de mostrarse, salvo que el anfitrión decida lo contrario.',
          ],
        },
        {
          heading: 'Con quién los compartimos',
          paragraphs: [
            'Usamos proveedores que nos ayudan a operar: alojamiento y base de datos, envío de correos y procesamiento de pagos. Tratan los datos por encargo nuestro y solo para prestar el servicio. Algunos pueden estar fuera de México.',
          ],
        },
        {
          heading: 'Tus derechos (ARCO)',
          paragraphs: [
            `Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su tratamiento, así como revocar tu consentimiento. Escríbenos a ${brand.contactEmail} indicando tu nombre, el evento del que se trata y qué necesitas. Respondemos en un máximo de 20 días hábiles.`,
          ],
        },
        {
          heading: 'Cookies y seguimiento',
          paragraphs: [
            'Usamos solo las cookies necesarias para iniciar sesión y recordar el idioma. Las páginas de invitación, álbum y pantalla en vivo no llevan herramientas de analítica de terceros.',
          ],
        },
        {
          heading: 'Cambios a este aviso',
          paragraphs: [
            'Si cambiamos este aviso publicaremos la nueva versión en esta página con su fecha. Si el cambio es importante, avisaremos por correo a los anfitriones.',
          ],
        },
      ],
    },
    en: {
      intro: `This policy explains what personal data ${brand.name} handles, what we use it for and how you can exercise your rights. We wrote it to be understood.`,
      sections: [
        {
          heading: 'Who is responsible for your data',
          paragraphs: [
            `${brand.name} is responsible for the personal data described in this policy. For any privacy matter, write to us at ${brand.contactEmail}.`,
          ],
        },
        {
          heading: 'What data we handle',
          list: [
            'From hosts: name, email address, country and the event details they enter (names, date, venues, photos and text).',
            'From guests, entered by the host: name, email or phone number and number of seats.',
            'From guests, when they RSVP: whether they will attend, how many people, dietary restrictions and any message they choose to leave.',
            'Photos and videos that guests upload to the event album.',
            'Payment data: handled by a payment provider. We do not store card numbers.',
            'Minimal technical data needed to run and secure the service, such as when an invitation was opened.',
          ],
        },
        {
          heading: 'What we use it for',
          list: [
            'Creating and displaying the invitation, the event website and the album.',
            'Sending each guest their invitation and recording their RSVP.',
            'Charging for the selected plan and providing support.',
            'Keeping the service secure and preventing abuse.',
          ],
          paragraphs: [
            'We do not use guest data for advertising, we do not sell it and we do not share it with third parties for their own purposes.',
          ],
        },
        {
          heading: 'Guest data',
          paragraphs: [
            'The host decides who to invite and shares their contact details with us. When uploading a guest list, the host confirms they have permission to share those details and that they will be used only for their event.',
            'If you received an invitation and want us to delete your data, use the link in the invitation or the email, or write to us.',
          ],
        },
        {
          heading: 'How long we keep it',
          list: [
            'Guest data: automatically deleted 90 days after the event date. Only totals are kept (for example, how many people confirmed), with no names or contact details.',
            'Album photos and videos: deleted when the period included in the plan ends.',
            'Host account: for as long as the account exists. Hosts can delete a guest, an event or their account at any time.',
          ],
          paragraphs: [
            'Seven days before automatic deletion we email the host so they can export their list.',
          ],
        },
        {
          heading: 'Minors',
          paragraphs: [
            'Celebrations such as quinceañeras involve minors. For that reason the album is never public or indexed by search engines, and photos require host approval before they are shown unless the host decides otherwise.',
          ],
        },
        {
          heading: 'Who we share it with',
          paragraphs: [
            'We rely on providers that help us operate: hosting and database, email delivery and payment processing. They handle data on our behalf and only to provide the service. Some may be located outside your country.',
          ],
        },
        {
          heading: 'Your rights',
          paragraphs: [
            `You can ask to access, correct or delete your data, or object to how it is used. Write to ${brand.contactEmail} with your name, the event in question and what you need. We reply within 20 business days.`,
          ],
        },
        {
          heading: 'Cookies and tracking',
          paragraphs: [
            'We use only the cookies needed to sign in and remember your language. Invitation, album and live-screen pages carry no third-party analytics.',
          ],
        },
        {
          heading: 'Changes to this policy',
          paragraphs: [
            'If we change this policy we will publish the new version on this page with its date. If the change is significant, we will email hosts.',
          ],
        },
      ],
    },
  },
};
