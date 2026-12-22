import { getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation';

export default async function NotFoundPage() {
  const t = await getTranslations('NotFound');

  return (
    <section className="wrap flex min-h-[70svh] flex-col items-start justify-center gap-6 py-24">
      <p className="label-caps text-gold">404</p>
      <h1 className="font-display text-5xl leading-none tracking-tight italic sm:text-7xl">
        {t('title')}
      </h1>
      <p className="text-muted max-w-xl text-lg">{t('text')}</p>
      <Link
        href="/"
        className="label-caps border-paper hover:bg-paper hover:text-ink inline-flex min-h-12 items-center rounded-full border px-6 transition-colors"
      >
        {t('back')}
      </Link>
    </section>
  );
}
