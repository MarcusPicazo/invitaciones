import type { Locale } from '@/i18n/locales';

/** Documento legal en un idioma. Texto plano: nada de HTML. */
export interface LegalDocument {
  /** Bajada que explica el documento en una o dos frases. */
  intro: string;
  sections: {
    heading: string;
    paragraphs?: string[];
    list?: string[];
  }[];
}

export interface LegalContent {
  /** Fecha de la última actualización, AAAA-MM-DD. */
  updated: string;
  documents: Record<Locale, LegalDocument>;
}
