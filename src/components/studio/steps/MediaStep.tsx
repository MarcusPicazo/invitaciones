'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { PIECE_IDS, type MediaItem, type PieceId } from '@/collections/_contract/schema';
import type { MediaSlot } from '@/collections/_contract/types';
import {
  focalToObjectPosition,
  MEDIA_LIMITS,
  parseAspect,
} from '@/collections/_runtime/motion-kit/mediaFrame.logic';
import { useStudio } from '@/components/studio/StudioProvider';
import { Button, Notice, cx, errorClass, hintClass } from '@/components/studio/ui';
import { AUDIO_MAX_BYTES, IMAGE_MAX_BYTES } from '@/lib/studio/media-probe';
import type { MediaError } from '@/lib/studio/types';

import { DropZone } from './shared-b/DropZone';
import { FocalPicker } from './shared-b/FocalPicker';
import { Badge, Block, StepBody } from './shared-b/layout';

const MEGABYTE = 1024 * 1024;

type RealSlot = MediaSlot & { kind: Exclude<MediaSlot['kind'], 'none'> };
const isRealSlot = (slot: MediaSlot): slot is RealSlot => slot.kind !== 'none';

const ACCEPT: Record<RealSlot['kind'], string> = {
  image: MEDIA_LIMITS.imageTypes.join(','),
  video: MEDIA_LIMITS.videoTypes.join(','),
  'image|video': [...MEDIA_LIMITS.imageTypes, ...MEDIA_LIMITS.videoTypes].join(','),
  audio: 'audio/*',
};

const KIND_KEY = {
  image: 'image',
  video: 'video',
  'image|video': 'imageOrVideo',
  audio: 'audio',
} as const satisfies Record<RealSlot['kind'], string>;

/** Tope de peso del archivo según su tipo, en MB (para el texto del error). */
function megabytesFor(file: Pick<File, 'type'>): number {
  if (file.type.startsWith('video/')) return MEDIA_LIMITS.videoBytes / MEGABYTE;
  if (file.type.startsWith('audio/')) return AUDIO_MAX_BYTES / MEGABYTE;
  return IMAGE_MAX_BYTES / MEGABYTE;
}

interface FileProblem {
  file: string;
  message: string;
}

interface SlotCardProps {
  slot: RealSlot;
}

/** Un espacio de medios: qué admite, lo que ya tiene y cómo subir más. */
function SlotCard({ slot }: SlotCardProps) {
  const t = useTranslations('StudioPanel');
  const { data, uiLocale, media } = useStudio();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<FileProblem[]>([]);
  const [status, setStatus] = useState('');

  const label = slot.label[uiLocale];
  const items = data.appearance.media[slot.id] ?? [];
  const max = slot.max ?? 1;
  const full = max > 1 && items.length >= max;
  const aspect = parseAspect(slot.aspect);
  const seconds = slot.maxVideoSeconds ?? MEDIA_LIMITS.videoSeconds;
  const takesImages = slot.kind === 'image' || slot.kind === 'image|video';
  const takesVideo = slot.kind === 'video' || slot.kind === 'image|video';

  const formats = [
    takesImages ? t('media.formats.image') : null,
    takesVideo
      ? t('media.formats.video', { seconds, megabytes: MEDIA_LIMITS.videoBytes / MEGABYTE })
      : null,
    slot.kind === 'audio' ? t('media.formats.audio') : null,
  ].filter((entry): entry is string => entry !== null);

  const describe = (error: MediaError, file: File): string => {
    switch (error) {
      case 'unsupported-format':
        return t('media.errors.unsupported-format', { formats: formats.join(' · ') });
      case 'too-large':
        return t('media.errors.too-large', {
          kind: file.type.startsWith('video/') ? 'video' : 'other',
          megabytes: megabytesFor(file),
        });
      case 'too-long':
        return t('media.errors.too-long', { seconds });
      default:
        return t(`media.errors.${error}`);
    }
  };

  const addFiles = async (files: File[]) => {
    setBusy(true);
    setStatus('');
    const failed: FileProblem[] = [];
    let added = 0;
    for (const file of files) {
      const result = await media.add(slot.id, file);
      if (result.ok) {
        added += 1;
        continue;
      }
      failed.push({ file: file.name, message: describe(result.error, file) });
      // Lleno: los demás archivos tampoco caben.
      if (result.error === 'slot-full') break;
    }
    setProblems(failed);
    if (added > 0) setStatus(t('media.added', { slot: label }));
    setBusy(false);
  };

  const remove = async (index: number) => {
    setProblems([]);
    await media.remove(slot.id, index);
    setStatus(t('media.removed', { slot: label }));
  };

  const kindName = (item: MediaItem) => t(`media.kind.${item.kind}`);

  const meta = [
    t(`media.kind.${KIND_KEY[slot.kind]}`),
    aspect
      ? t('media.shape', {
          aspect: slot.aspect ?? '',
          orientation: t(
            `media.orientation.${
              aspect.ratio === 1 ? 'square' : aspect.ratio > 1 ? 'landscape' : 'portrait'
            }`,
          ),
        })
      : null,
    t('media.count', { used: items.length, max }),
  ].filter(Boolean);

  return (
    <article
      aria-labelledby={`${id}-title`}
      data-testid={`media-slot-${slot.id}`}
      data-filled={items.length}
      className="border-line bg-ink-2/60 flex flex-col gap-3 rounded-2xl border p-4"
    >
      <header className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <h4 id={`${id}-title`} className="text-paper text-base leading-snug font-medium">
            {label}
          </h4>
          <Badge tone={slot.requirement === 'required' ? 'gold' : 'muted'}>
            {slot.requirement === 'required' ? t('common.required') : t('common.optional')}
          </Badge>
        </div>
        <p className="text-paper-2 text-sm leading-snug" data-testid={`media-meta-${slot.id}`}>
          {meta.join(' · ')}
        </p>
        <p id={`${id}-formats`} className={hintClass}>
          {formats.join(' · ')}
        </p>
      </header>

      {items.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {items.map((item, index) => {
            const position = index + 1;
            const kind = kindName(item);
            const itemLabel = t('media.item', { kind, position });
            const src = media.resolve(item.kind === 'video' ? (item.poster ?? item.src) : item.src);
            const visual = item.kind !== 'audio';
            return (
              <li
                key={`${item.src}-${index}`}
                data-testid={`media-item-${slot.id}-${index}`}
                className="border-line flex flex-col gap-3 border-t pt-3 first:border-t-0 first:pt-0"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-paper text-sm font-medium">{itemLabel}</span>
                  <Button
                    variant="ghost"
                    compact
                    onClick={() => remove(index)}
                    aria-label={t('media.removeItem', { kind, position })}
                    data-testid={`media-remove-${slot.id}-${index}`}
                  >
                    {t('common.remove')}
                  </Button>
                </div>

                {!visual ? null : src === '' ? (
                  <p className={hintClass}>{t('media.loading')}</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-start gap-3">
                      <FocalPicker
                        src={src}
                        video={item.kind === 'video' && !item.poster}
                        alt={itemLabel}
                        focal={item.focal}
                        onChange={(focal) => media.setFocal(slot.id, index, focal)}
                        label={t('media.focal.label', { kind, position })}
                        valueText={(x, y) => t('media.focal.value', { x, y })}
                        describedBy={`${id}-focal-hint`}
                        testId={`media-focal-${slot.id}-${index}`}
                      />
                      {aspect && !(item.kind === 'video' && !item.poster) ? (
                        <figure className="flex w-24 shrink-0 flex-col gap-1.5">
                          <div
                            className="border-line bg-ink-3 w-full overflow-hidden rounded-lg border"
                            style={{ aspectRatio: aspect.css }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element -- foto local (`blob:`) */}
                            <img
                              src={src}
                              alt=""
                              data-testid={`media-crop-${slot.id}-${index}`}
                              className="size-full object-cover"
                              style={{ objectPosition: focalToObjectPosition(item.focal) }}
                            />
                          </div>
                          <figcaption className="text-muted text-xs leading-snug">
                            {t('media.focal.preview', { aspect: slot.aspect ?? '' })}
                          </figcaption>
                        </figure>
                      ) : null}
                    </div>
                    {item.focal ? (
                      <Button
                        variant="ghost"
                        compact
                        onClick={() => media.setFocal(slot.id, index, { x: 0.5, y: 0.5 })}
                        className="self-start"
                      >
                        {t('media.focal.center')}
                      </Button>
                    ) : null}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={hintClass}>
          {slot.requirement === 'required' ? t('media.emptyRequired') : t('media.emptyOptional')}
        </p>
      )}

      {items.some((item) => item.kind !== 'audio') ? (
        <p id={`${id}-focal-hint`} className={hintClass}>
          <span className="text-paper-2 font-medium">{t('media.focal.title')}.</span>{' '}
          {t('media.focal.hint')}
        </p>
      ) : null}

      {full ? (
        <p className={hintClass} data-testid={`media-full-${slot.id}`}>
          {t('media.full')}
        </p>
      ) : (
        <DropZone
          accept={ACCEPT[slot.kind]}
          multiple={max > 1}
          disabled={busy}
          onFiles={addFiles}
          prompt={busy ? t('media.adding') : t('media.drop')}
          activePrompt={t('media.dropActive')}
          buttonLabel={
            items.length > 0 && max === 1 ? t('media.replace') : t('media.choose', { count: max })
          }
          describedBy={`${id}-formats`}
          testId={`media-drop-${slot.id}`}
          inputTestId={`media-input-${slot.id}`}
        />
      )}

      {problems.length > 0 ? (
        <ul role="alert" data-testid={`media-error-${slot.id}`} className="flex flex-col gap-1">
          {problems.map((problem, index) => (
            <li key={`${problem.file}-${index}`} className={errorClass}>
              {t('media.errors.withFile', { file: problem.file, message: problem.message })}
            </li>
          ))}
        </ul>
      ) : null}

      <p role="status" className="sr-only" data-testid={`media-status-${slot.id}`}>
        {status}
      </p>
    </article>
  );
}

/**
 * Paso "Fotos y video": solo los espacios que la colección declara, agrupados
 * por pieza. Cada uno dice si es obligatorio, qué forma le va mejor y cuántos
 * archivos admite; se sube con botón o arrastrando y se marca el punto de
 * interés de cada foto. Las partes que son solo arte se listan aparte.
 */
export default function MediaStep() {
  const t = useTranslations('StudioPanel');
  const tPieces = useTranslations('Pieces');
  const { manifest, uiLocale, setStep } = useStudio();

  const real = manifest.mediaSlots.filter(isRealSlot);
  const art = manifest.mediaSlots.filter((slot) => !isRealSlot(slot));
  const groups = PIECE_IDS.map((piece: PieceId) => ({
    piece,
    slots: real.filter((slot) => slot.piece === piece),
  })).filter((group) => group.slots.length > 0);

  return (
    <StepBody testId="studio-step-media">
      {real.length === 0 ? (
        <Notice title={t('media.artOnly.title')} testId="media-art-only">
          <p>{t('media.artOnly.text', { collection: manifest.name[uiLocale] })}</p>
          <Button onClick={() => setStep('collection')} className="mt-2 self-start">
            {t('media.artOnly.action')}
          </Button>
        </Notice>
      ) : null}

      {groups.map((group) => (
        <Block key={group.piece} title={tPieces(group.piece)} testId={`media-piece-${group.piece}`}>
          {group.slots.map((slot) => (
            <SlotCard key={slot.id} slot={slot} />
          ))}
        </Block>
      ))}

      {art.length > 0 ? (
        <Block title={t('media.art.title')} lede={t('media.art.text')} testId="media-art">
          <ul className="flex flex-col gap-2">
            {art.map((slot) => (
              <li
                key={slot.id}
                data-testid={`media-art-${slot.id}`}
                className="flex items-baseline justify-between gap-3"
              >
                <span className={cx('text-paper-2 text-[0.95rem] leading-snug')}>
                  {slot.label[uiLocale]}
                </span>
                <span className="label-caps text-muted shrink-0">{tPieces(slot.piece)}</span>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}
    </StepBody>
  );
}
