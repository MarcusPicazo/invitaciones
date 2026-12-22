import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { listCollections } from '@/collections/_contract/registry';
import { Link } from '@/i18n/navigation';
import { toLocale } from '@/i18n/locales';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Collections');
  return { title: t('metaTitle'), description: t('metaDescription') };
}

export default async function CollectionsPage() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Collections');
  const tTypes = await getTranslations('EventTypes');
  const collections = listCollections();

  return (
    <section className="wrap flex flex-col gap-12 py-16 md:py-24">
      <header className="flex max-w-3xl flex-col gap-5">
        <p className="label-caps text-gold">{t('kicker')}</p>
        <h1 className="font-display text-[clamp(2.4rem,7vw,5rem)] leading-[0.95] tracking-[-0.03em] text-balance">
          {t.rich('title', { em: (chunks) => <em className="text-gold-2 italic">{chunks}</em> })}
        </h1>
        <p className="text-paper-2 text-lg leading-snug">{t('lede')}</p>
      </header>

      <ul className="grid gap-6 md:grid-cols-2">
        {collections.map((manifest) => (
          <li key={manifest.slug}>
            <Link
              href={{ pathname: '/colecciones/[slug]', params: { slug: manifest.slug } }}
              className="border-line hover:border-gold group flex h-full flex-col gap-4 rounded-3xl border p-8 transition-colors"
            >
              <p className="label-caps text-muted">
                {manifest.eventTypes.map((type) => tTypes(type)).join(' · ')}
              </p>
              <h2 className="font-display text-4xl leading-none tracking-tight italic">
                {manifest.name[locale]}
              </h2>
              <p className="text-paper-2">{manifest.tagline[locale]}</p>
              <span className="label-caps text-gold group-hover:text-gold-2 mt-auto pt-4">
                {t('viewDemo')} →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
