import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { ChapterProgress } from '@/components/site/home/ChapterProgress';
import { Fiestas } from '@/components/site/home/Fiestas';
import { Hero } from '@/components/site/home/Hero';
import { HowItWorks } from '@/components/site/home/HowItWorks';
import { InkBrush, InkCurtain } from '@/components/site/home/Ink';
import { Overture } from '@/components/site/home/Overture';
import { overtureScript } from '@/components/site/home/overture-script';
import { Reel } from '@/components/site/home/Reel';
import { ThreePieces } from '@/components/site/home/ThreePieces';
import { PriceScene } from '@/components/site/PriceScene';
import { Wordmark } from '@/components/site/Wordmark';
import { brand } from '@/config/brand';
import { defaultLocale, toLocale } from '@/i18n/locales';
import { localizedPaths } from '@/lib/seo/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const locale = toLocale(await getLocale());
  const paths = localizedPaths('/');
  return {
    alternates: {
      canonical: paths[locale],
      languages: { ...paths, 'x-default': paths[defaultLocale] },
    },
  };
}

/**
 * Capítulos de la portada, en orden. Cada `id` es el ancla de su sección y una
 * marca de la barra de progreso (el último, `cierre`, es el pie del sitio).
 */
const CHAPTERS = ['portada', 'reel', 'como', 'piezas', 'fiestas', 'precio', 'cierre'] as const;

/**
 * Portada: la primera invitación que recibe el cliente
 * (`docs/ETAPA-2-5-SITIO.md`, sección 3). Hero y obertura, el reel, cómo
 * funciona, un diseño tres piezas, el capítulo de papel (nuestras fiestas y el
 * precio) y el cierre, que es el pie del sitio.
 */
export default async function HomePage() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Home');

  return (
    <>
      <ChapterProgress
        label={t('chapters.label')}
        chapters={CHAPTERS.map((id) => ({ id, label: t(`chapters.${id}`) }))}
      />

      {/*
        Hero y obertura (solo la primera visita de la sesión). El script va primero:
        decide antes de pintar nada si esta visita tiene obertura. El hero va antes
        que la obertura para que el titular esté en el primer pintado.
      */}
      <div id="portada" className="st-portada" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: overtureScript }} />
        <Hero locale={locale} />
        <Overture
          brand={<Wordmark size="md" filled />}
          tagline={brand.tagline[locale]}
          labels={{
            title: t('overture.title'),
            withSound: t('overture.withSound'),
            withoutSound: t('overture.withoutSound'),
            hint: t('overture.hint'),
          }}
        />
      </div>

      <Reel locale={locale} />
      <HowItWorks locale={locale} />
      <ThreePieces locale={locale} />

      {/* Capítulos de papel: se entra con una pincelada y se sale con una cortina. */}
      <InkBrush />
      <div className="st-papel" data-tono="papel">
        <Fiestas locale={locale} />
        <section id="precio" className="st-precio-cap" aria-labelledby="precio-titulo">
          <h2 id="precio-titulo" className="sr-only">
            {t('chapters.precio')}
          </h2>
          <PriceScene locale={locale} headingLevel="h3" />
        </section>
        <InkCurtain />
      </div>
    </>
  );
}
