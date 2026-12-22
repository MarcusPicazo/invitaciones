import { brand } from '@/config/brand';

import type { LegalContent } from './types';

/** Términos de uso (borrador). Debe revisarlos un abogado antes de vender. */
export const terms: LegalContent = {
  updated: '2026-12-22',
  documents: {
    es: {
      intro: `Estos términos regulan el uso de ${brand.name}. Al crear una cuenta o publicar un evento aceptas lo que aquí se describe.`,
      sections: [
        {
          heading: 'El servicio',
          paragraphs: [
            `${brand.name} permite crear invitaciones digitales, una página del evento y un álbum compartido a partir de diseños prearmados ("colecciones"). El servicio se ofrece por evento.`,
          ],
        },
        {
          heading: 'Tu cuenta',
          paragraphs: [
            'Necesitas una cuenta para guardar y publicar un evento. Eres responsable de lo que se haga con ella y de mantener tu acceso seguro.',
          ],
        },
        {
          heading: 'Tu contenido',
          paragraphs: [
            'Los textos, fotos y datos que subes son tuyos. Nos das permiso para alojarlos y mostrarlos con el único fin de prestar el servicio.',
            'Te comprometes a subir solo contenido que tengas derecho a usar y que no sea ilegal, ofensivo ni vulnere derechos de otras personas.',
          ],
        },
        {
          heading: 'Datos de tus invitados',
          paragraphs: [
            'Al cargar tu lista de invitados declaras que tienes su permiso para compartir sus datos de contacto con nosotros y que los usarás solo para tu evento. No se permite usar el servicio para enviar mensajes no solicitados.',
          ],
        },
        {
          heading: 'Precio y pagos',
          list: [
            'Diseñar tu evento y ver la vista previa es gratis. Se paga una sola vez por evento, al publicar.',
            'El precio es por evento, no por invitado, e incluye la invitación, la página del evento, la lista de invitados con confirmaciones y el álbum compartido.',
            'Cada invitación termina con un enlace discreto a nuestra plataforma.',
            'Los pagos los procesa un proveedor externo. Las políticas de reembolso se publicarán antes de abrir los pagos.',
          ],
        },
        {
          heading: 'Colecciones y propiedad intelectual',
          paragraphs: [
            `Los diseños, animaciones y el software de ${brand.name} son nuestros o de quienes nos los licencian. Tu pago te da derecho a usarlos para tu evento; no a copiarlos, revenderlos ni reutilizarlos fuera de la plataforma.`,
          ],
        },
        {
          heading: 'Disponibilidad',
          paragraphs: [
            'Trabajamos para que el servicio esté disponible todo el tiempo, pero puede haber interrupciones por mantenimiento o por causas fuera de nuestro control. Si un problema afecta tu evento, escríbenos y buscaremos una solución.',
          ],
        },
        {
          heading: 'Conservación y borrado',
          paragraphs: [
            'Los datos de invitados se eliminan 90 días después del evento y el álbum 6 meses después del evento, como explica el aviso de privacidad. Exporta lo que quieras conservar antes de esas fechas.',
          ],
        },
        {
          heading: 'Límite de responsabilidad',
          paragraphs: [
            'El servicio se ofrece tal cual. En la medida que la ley lo permita, nuestra responsabilidad total frente a ti se limita al monto que pagaste por el evento afectado.',
          ],
        },
        {
          heading: 'Cambios y contacto',
          paragraphs: [
            `Podemos actualizar estos términos; publicaremos la versión nueva en esta página con su fecha. Para cualquier duda escríbenos a ${brand.contactEmail}.`,
          ],
        },
      ],
    },
    en: {
      intro: `These terms govern the use of ${brand.name}. By creating an account or publishing an event you agree to what is described here.`,
      sections: [
        {
          heading: 'The service',
          paragraphs: [
            `${brand.name} lets you create digital invitations, an event website and a shared album from ready-made designs ("collections"). The service is offered per event.`,
          ],
        },
        {
          heading: 'Your account',
          paragraphs: [
            'You need an account to save and publish an event. You are responsible for what is done with it and for keeping your access secure.',
          ],
        },
        {
          heading: 'Your content',
          paragraphs: [
            'The text, photos and details you upload are yours. You give us permission to host and display them for the sole purpose of providing the service.',
            'You agree to upload only content you have the right to use and that is not illegal, offensive or in violation of other people’s rights.',
          ],
        },
        {
          heading: 'Your guests’ data',
          paragraphs: [
            'By uploading your guest list you state that you have their permission to share their contact details with us and that you will use them only for your event. Using the service to send unsolicited messages is not allowed.',
          ],
        },
        {
          heading: 'Price and payments',
          list: [
            'Designing your event and previewing it is free. You pay once per event, when you publish.',
            'The price is per event, not per guest, and includes the invitation, the event website, the guest list with RSVPs and the shared album.',
            'Every invitation ends with a discreet link to our platform.',
            'Payments are handled by an external provider. Refund policies will be published before payments open.',
          ],
        },
        {
          heading: 'Collections and intellectual property',
          paragraphs: [
            `The designs, animations and software of ${brand.name} belong to us or to those who license them to us. Your payment gives you the right to use them for your event, not to copy, resell or reuse them outside the platform.`,
          ],
        },
        {
          heading: 'Availability',
          paragraphs: [
            'We work to keep the service available at all times, but there may be interruptions due to maintenance or causes beyond our control. If a problem affects your event, write to us and we will look for a solution.',
          ],
        },
        {
          heading: 'Retention and deletion',
          paragraphs: [
            'Guest data is deleted 90 days after the event and the album 6 months after the event, as explained in the privacy policy. Export anything you want to keep before those dates.',
          ],
        },
        {
          heading: 'Limitation of liability',
          paragraphs: [
            'The service is provided as is. To the extent permitted by law, our total liability to you is limited to the amount you paid for the affected event.',
          ],
        },
        {
          heading: 'Changes and contact',
          paragraphs: [
            `We may update these terms; we will publish the new version on this page with its date. For any question, write to ${brand.contactEmail}.`,
          ],
        },
      ],
    },
  },
};
