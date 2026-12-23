'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';

import { collectionPalettes, mediaLostOnSwitch } from '@/collections/_contract/appearance';
import {
  getCollection,
  isCollectionSlug,
  listCollections,
  type CollectionSlug,
} from '@/collections/_contract/registry';
import { EVENT_TYPES, type EventType } from '@/collections/_contract/schema';
import type { CollectionManifest } from '@/collections/_contract/types';
import { useStudio } from '@/components/studio/StudioProvider';
import { Button, Notice, cx, hintClass } from '@/components/studio/ui';
import {
  availableEventTypes,
  GUIDE_COLORS,
  GUIDE_LIGHTS,
  GUIDE_MEDIA,
  GUIDE_MOODS,
  parseGuideAnswers,
  pickPalette,
  recommend,
  type GuideAnswers,
  type Recommendation,
  type RecommendReason,
} from '@/lib/studio/recommend';

import {
  readGuideAnswers,
  readGuideAnswersOnServer,
  subscribeGuideAnswers,
  writeGuideAnswers,
} from './shared-b/guide-store';
import { Badge, StepBody } from './shared-b/layout';
import { PaletteSwatch } from './shared-b/PaletteSwatch';

const QUESTIONS = ['eventType', 'mood', 'light', 'media', 'color'] as const;
type Question = (typeof QUESTIONS)[number];

/** Cuántas colecciones se recomiendan al final. */
const MAX_PICKS = 3;

interface OptionProps {
  selected: boolean;
  onSelect: () => void;
  testId: string;
  title: ReactNode;
  hint?: ReactNode;
}

/** Opción grande de un toque. */
function Option({ selected, onSelect, testId, title, hint }: OptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      data-testid={testId}
      className={cx(
        'flex min-h-14 w-full cursor-pointer flex-col justify-center gap-0.5 rounded-2xl border px-4 py-3 text-left transition-colors',
        selected ? 'border-gold bg-gold/10' : 'border-line bg-ink-2 hover:border-paper/40',
      )}
    >
      <span className="text-paper text-base leading-snug font-medium">{title}</span>
      {hint ? <span className="text-muted text-sm leading-snug">{hint}</span> : null}
    </button>
  );
}

/**
 * Paso "Guíame" (opcional): cinco preguntas, una a la vez. Cada respuesta se
 * aplica de inmediato al borrador (colección y paleta), así la vista previa se
 * va encendiendo; al final recomienda hasta tres colecciones con su paleta.
 */
export default function GuideStep() {
  const t = useTranslations('StudioPanel');
  const tTypes = useTranslations('EventTypes');
  const studio = useStudio();
  const { draft, data, manifest, uiLocale } = studio;

  const manifests = useMemo(() => listCollections(), []);
  const eventTypes = useMemo(() => availableEventTypes(manifests, EVENT_TYPES), [manifests]);

  const stored = useSyncExternalStore(
    subscribeGuideAnswers,
    readGuideAnswers,
    readGuideAnswersOnServer,
  );
  const answers = useMemo(() => parseGuideAnswers(stored, eventTypes), [stored, eventTypes]);

  // Sin posición elegida, se abre en la primera pregunta sin responder (o en el resultado).
  const firstOpen = QUESTIONS.findIndex((question) => answers[question] === undefined);
  const [chosenAt, setChosenAt] = useState<number | null>(null);
  const at = chosenAt ?? (firstOpen === -1 ? QUESTIONS.length : firstOpen);
  const question = QUESTIONS[at];

  const [announcement, setAnnouncement] = useState('');

  const paletteName = (owner: CollectionManifest, id: string) =>
    collectionPalettes(owner).find((option) => option.id === id)?.name[uiLocale] ?? id;

  /** Cambia a la colección (si hace falta) y le pone la paleta. */
  const apply = (pick: Pick<Recommendation, 'slug' | 'palette'>, type: EventType | undefined) => {
    const other = pick.slug !== draft.collection && isCollectionSlug(pick.slug) ? pick.slug : null;
    if (!other && pick.slug !== draft.collection) return;
    const target = other ? getCollection(other).manifest : manifest;
    const wasSample = Boolean(draft.fromSample);
    if (other) studio.setCollection(other);
    studio.setAppearance({ palette: pick.palette, customAccent: undefined });
    if (type && target.eventTypes.includes(type)) {
      let retyped = false;
      studio.update((current) => {
        if (current.type === type) return current;
        retyped = true;
        return { ...current, type };
      });
      // Con los datos de ejemplo intactos, se muestran los de ese tipo de evento.
      if (retyped && wasSample) void studio.fillWithSample();
    }
    setAnnouncement(
      t('guide.updated', {
        collection: target.name[uiLocale],
        palette: paletteName(target, pick.palette),
      }),
    );
  };

  const answer = (patch: GuideAnswers) => {
    const next = { ...answers, ...patch };
    writeGuideAnswers(next);
    setChosenAt(at + 1);

    const [top] = recommend(next, manifests);
    if (!top || !isCollectionSlug(top.slug)) return;
    // Mientras responde no se cambia de colección si eso se llevaría fotos que ya
    // subió: ahí solo se ajusta la paleta. En el resultado decide con el aviso a la vista.
    const target = getCollection(top.slug).manifest;
    const safe =
      top.slug === draft.collection || mediaLostOnSwitch(target, data.appearance).length === 0;
    if (safe) apply(top, next.eventType);
    else apply({ slug: draft.collection, palette: pickPalette(manifest, next).id }, undefined);
  };

  const restart = () => {
    writeGuideAnswers({});
    setChosenAt(0);
    setAnnouncement('');
  };

  const skip = (
    <Button variant="ghost" onClick={() => studio.setStep('collection')} data-testid="guide-skip">
      {t('guide.skip')}
    </Button>
  );

  const status = (
    <p role="status" className="sr-only" data-testid="guide-status">
      {announcement}
    </p>
  );

  // ── Resultado ────────────────────────────────────────────────────────────
  if (!question) {
    const all = recommend(answers, manifests);
    const picks = all.slice(0, MAX_PICKS);
    const noneForType =
      answers.eventType !== undefined &&
      !manifests.some((entry) => entry.eventTypes.includes(answers.eventType as EventType));

    const reasonText = (reason: RecommendReason): string => {
      if (reason === 'light') {
        return answers.light === 'day'
          ? t('guide.reasons.lightDay')
          : t('guide.reasons.lightNight');
      }
      if (reason === 'media') {
        return answers.media === 'photos'
          ? t('guide.reasons.mediaPhotos')
          : t('guide.reasons.mediaIllustration');
      }
      return t(`guide.reasons.${reason}`);
    };

    return (
      <StepBody testId="studio-step-guide">
        <div className="flex flex-col gap-5" data-testid="guide" data-guide="results">
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-paper text-xl leading-tight">
              {t('guide.results.title')}
            </h3>
            <p className={hintClass}>{t('guide.results.lede')}</p>
          </div>

          {noneForType ? (
            <Notice testId="guide-none-for-type">{t('guide.results.noneForType')}</Notice>
          ) : null}

          <ul className="flex flex-col gap-3">
            {picks.map((pick, index) => {
              if (!isCollectionSlug(pick.slug)) return null;
              const slug: CollectionSlug = pick.slug;
              const target = getCollection(slug).manifest;
              const name = target.name[uiLocale];
              const palette = collectionPalettes(target).find(
                (option) => option.id === pick.palette,
              );
              const thumbnail = target.thumbnails[uiLocale].invitation;
              const current = slug === draft.collection;
              const lost = current ? [] : mediaLostOnSwitch(target, data.appearance);
              return (
                <li key={slug}>
                  <button
                    type="button"
                    onClick={() => {
                      apply(pick, answers.eventType);
                      studio.setStep('details');
                    }}
                    aria-label={t('guide.results.use', { collection: name })}
                    data-testid={`guide-result-${slug}`}
                    data-palette={pick.palette}
                    className={cx(
                      'flex w-full cursor-pointer items-stretch gap-4 rounded-2xl border p-3 text-left transition-colors',
                      index === 0
                        ? 'border-gold bg-gold/10'
                        : 'border-line bg-ink-2 hover:border-paper/40',
                    )}
                  >
                    {thumbnail ? (
                      <span className="border-line bg-ink-3 relative block w-[4.5rem] shrink-0 self-start overflow-hidden rounded-xl border">
                        <Image
                          src={thumbnail.src}
                          width={thumbnail.width}
                          height={thumbnail.height}
                          alt=""
                          sizes="72px"
                          className="aspect-[9/16] w-full object-cover object-top"
                        />
                      </span>
                    ) : null}
                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      {index === 0 ? (
                        <span>
                          <Badge tone="gold">{t('guide.results.best')}</Badge>
                        </span>
                      ) : null}
                      <span className="flex flex-col gap-0.5">
                        <span className="font-display text-paper text-2xl leading-none italic">
                          {name}
                        </span>
                        <span className="text-paper-2 text-sm leading-snug">
                          {target.tagline[uiLocale]}
                        </span>
                      </span>
                      {palette ? (
                        <span className="text-paper-2 flex items-center gap-2 text-sm">
                          <PaletteSwatch colors={palette.swatches} size={22} />
                          {t('guide.results.palette', { palette: palette.name[uiLocale] })}
                        </span>
                      ) : null}
                      {pick.reasons.length > 0 ? (
                        <span className="flex flex-wrap gap-1.5">
                          {pick.reasons.map((reason) => (
                            <Badge key={reason} tone="quiet">
                              {reasonText(reason)}
                            </Badge>
                          ))}
                        </span>
                      ) : null}
                      {lost.length > 0 ? (
                        <span className="text-gold-2 text-sm leading-snug">
                          {t('guide.results.lost')}
                        </span>
                      ) : null}
                      <span className="text-gold-2 mt-auto pt-1 text-sm font-medium">
                        {t('guide.results.use', { collection: name })} →
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {all.length < MAX_PICKS ? (
            <p className={hintClass}>{t('guide.results.moreSoon')}</p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button onClick={restart} data-testid="guide-restart">
              {t('guide.results.restart')}
            </Button>
            {skip}
          </div>
          {status}
        </div>
      </StepBody>
    );
  }

  // ── Preguntas ────────────────────────────────────────────────────────────
  const options: Record<Question, ReactNode> = {
    eventType: eventTypes.map((type) => (
      <Option
        key={type}
        selected={answers.eventType === type}
        onSelect={() => answer({ eventType: type })}
        testId={`guide-option-${type}`}
        title={tTypes(type)}
      />
    )),
    mood: GUIDE_MOODS.map((mood) => (
      <Option
        key={mood}
        selected={answers.mood === mood}
        onSelect={() => answer({ mood })}
        testId={`guide-option-${mood}`}
        title={t(`guide.questions.mood.${mood}`)}
        hint={t(`guide.questions.mood.${mood}Hint`)}
      />
    )),
    light: GUIDE_LIGHTS.map((light) => (
      <Option
        key={light}
        selected={answers.light === light}
        onSelect={() => answer({ light })}
        testId={`guide-option-${light}`}
        title={t(`guide.questions.light.${light}`)}
        hint={t(`guide.questions.light.${light}Hint`)}
      />
    )),
    media: GUIDE_MEDIA.map((media) => (
      <Option
        key={media}
        selected={answers.media === media}
        onSelect={() => answer({ media })}
        testId={`guide-option-${media}`}
        title={t(`guide.questions.media.${media}`)}
        hint={t(`guide.questions.media.${media}Hint`)}
      />
    )),
    color: GUIDE_COLORS.map((color) => {
      const selected = answers.color?.toUpperCase() === color.hex;
      return (
        <button
          key={color.id}
          type="button"
          aria-pressed={selected}
          onClick={() => answer({ color: color.hex })}
          data-testid={`guide-option-${color.id}`}
          className="group flex min-h-11 cursor-pointer flex-col items-center gap-2 rounded-2xl px-1 pt-2 pb-1"
        >
          <PaletteSwatch colors={[color.hex]} selected={selected} size={52} />
          <span
            className={cx(
              'text-[0.82rem] leading-tight transition-colors',
              selected ? 'text-paper font-medium' : 'text-paper-2 group-hover:text-paper',
            )}
          >
            {t(`guide.questions.color.${color.id}`)}
          </span>
        </button>
      );
    }),
  };

  return (
    <StepBody testId="studio-step-guide">
      <div className="flex flex-col gap-5" data-testid="guide" data-guide={question}>
        <div className="flex flex-col gap-2.5">
          <p className="label-caps text-muted" data-testid="guide-progress">
            {t('guide.progress', { current: at + 1, total: QUESTIONS.length })}
          </p>
          <div aria-hidden="true" className="flex gap-1.5">
            {QUESTIONS.map((entry, index) => (
              <span
                key={entry}
                className={cx(
                  'h-1 flex-1 rounded-full transition-colors',
                  index < at ? 'bg-gold' : index === at ? 'bg-paper' : 'bg-paper/15',
                )}
              />
            ))}
          </div>
        </div>

        <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
          <legend className="font-display text-paper mb-3 p-0 text-2xl leading-tight">
            {t(`guide.questions.${question}.title`)}
          </legend>
          <div
            className={
              question === 'color' ? 'grid grid-cols-4 gap-x-1 gap-y-3' : 'flex flex-col gap-2'
            }
          >
            {options[question]}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="ghost"
            disabled={at === 0}
            onClick={() => setChosenAt(at - 1)}
            data-testid="guide-back"
          >
            {t('guide.back')}
          </Button>
          {skip}
        </div>
        {status}
      </div>
    </StepBody>
  );
}
