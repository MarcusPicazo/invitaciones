import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

import { defaultCollectionPalette, type CollectionManifest } from '@/collections/_contract/types';
import type { Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { PhoneFrame } from './PhoneFrame';

interface CollectionCardProps {
  manifest: CollectionManifest;
  locale: Locale;
  /** `true` en la primera tarjeta visible: su imagen se carga con prioridad. */
  eager?: boolean;
  /** Nivel del título, según dónde se use la tarjeta. */
  headingLevel?: 'h2' | 'h3';
}

/** Tarjeta de una colección para el catálogo y la página de inicio. */
export async function CollectionCard({
  manifest,
  locale,
  eager = false,
  headingLevel: Heading = 'h3',
}: CollectionCardProps) {
  const t = await getTranslations('Collections');
  const tTypes = await getTranslations('EventTypes');
  const tPieces = await getTranslations('Pieces');
  const name = manifest.name[locale];
  const thumbnail = manifest.thumbnails[locale].invitation;
  const [dark, , accent] = defaultCollectionPalette(manifest)?.swatches ?? [];

  return (
    <Link
      href={{ pathname: '/colecciones/[slug]', params: { slug: manifest.slug } }}
      className="group border-line hover:border-gold flex h-full flex-col overflow-hidden rounded-[2rem] border transition-colors"
    >
      <div
        className="flex justify-center px-10 pt-10"
        style={{
          background: `radial-gradient(120% 90% at 50% 0%, ${accent ?? '#e3b04b'}33, transparent 70%), ${dark ?? '#171311'}`,
        }}
      >
        <PhoneFrame className="-mb-24 max-w-[230px] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-3">
          {thumbnail ? (
            <Image
              src={thumbnail.src}
              width={thumbnail.width}
              height={thumbnail.height}
              alt={t('thumbnailAlt', { piece: tPieces('invitation'), collection: name })}
              sizes="230px"
              loading={eager ? 'eager' : 'lazy'}
              placeholder={thumbnail.blurDataURL ? 'blur' : 'empty'}
              blurDataURL={thumbnail.blurDataURL}
              className="size-full object-cover object-top"
            />
          ) : null}
        </PhoneFrame>
      </div>
      <div className="bg-ink relative flex flex-1 flex-col gap-3 p-8">
        <p className="label-caps text-muted">
          {manifest.eventTypes.map((type) => tTypes(type)).join(' · ')}
        </p>
        <Heading className="font-display text-4xl leading-none tracking-tight italic">
          {name}
        </Heading>
        <p className="text-paper-2">{manifest.tagline[locale]}</p>
        <span className="label-caps text-gold group-hover:text-gold-2 mt-auto pt-4">
          {t('viewDemo')} →
        </span>
      </div>
    </Link>
  );
}
