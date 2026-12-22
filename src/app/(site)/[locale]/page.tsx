import { getTranslations } from 'next-intl/server';

const PILLARS = ['invitation', 'site', 'album'] as const;

export default async function HomePage() {
  const t = await getTranslations('Home');

  return (
    <>
      <section className="wrap flex min-h-[72svh] flex-col justify-center gap-8 py-20">
        <p className="label-caps text-gold">{t('kicker')}</p>
        <h1 className="font-display max-w-[14ch] text-[clamp(2.9rem,10.5vw,8.5rem)] leading-[0.92] tracking-[-0.035em] text-balance">
          {t.rich('title', {
            em: (chunks) => <em className="text-gold-2 italic">{chunks}</em>,
          })}
        </h1>
        <p className="text-paper-2 max-w-2xl text-[clamp(1.1rem,2.2vw,1.4rem)] leading-snug">
          {t('lede')}
        </p>
        <p className="label-caps border-line text-muted inline-flex min-h-11 items-center self-start rounded-3xl border px-5 py-3">
          {t('status')}
        </p>
      </section>

      <section className="border-line border-t">
        <ul className="wrap grid gap-10 py-16 md:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <li key={pillar} className="flex flex-col gap-3">
              <span className="label-caps text-gold">{String(index + 1).padStart(2, '0')}</span>
              <h2 className="font-display text-3xl leading-none tracking-tight italic">
                {t(`pillars.${pillar}.title`)}
              </h2>
              <p className="text-muted">{t(`pillars.${pillar}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
