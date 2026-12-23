'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { resolveAppearance } from '@/collections/_contract/appearance';
import { MOTION_LEVELS, type MotionLevel } from '@/collections/_runtime/motion-kit/levels';
import { useStudio } from '@/components/studio/StudioProvider';
import {
  Button,
  Notice,
  Segmented,
  TextInput,
  Toggle,
  cx,
  errorClass,
  hintClass,
  labelClass,
} from '@/components/studio/ui';
import { AUDIO_MAX_BYTES } from '@/lib/studio/media-probe';

import { FileButton } from './shared-b/FileButton';
import { Badge, Block, StepBody } from './shared-b/layout';
import { RadioCards } from './shared-b/RadioCards';

type MusicSource = 'link' | 'file';
type FileStatus = 'idle' | 'saving' | 'saved' | 'not-audio' | 'too-large' | 'error';

/** Los archivos del anfitrión viven en el navegador con esta marca (ver `StudioDraft`). */
const isLocalFile = (src: string | undefined) => Boolean(src?.startsWith('idb:'));

const isHttpUrl = (text: string) => {
  try {
    return /^https?:$/.test(new URL(text).protocol);
  } catch {
    return false;
  }
};

/** "mi-cancion.mp3" → "mi cancion". */
const titleFromFile = (name: string) =>
  name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim()
    .slice(0, 120);

/**
 * Paso "Apertura y movimiento": variante de apertura, nivel de movimiento y
 * música (siempre opcional, con aviso de derechos, y nunca suena sola).
 */
export default function MotionStep() {
  const t = useTranslations('StudioPanel');
  const { manifest, data, uiLocale, setAppearance, replayIntro, saveMusicFile } = useStudio();
  const fileHintId = useId();

  const { intro } = resolveAppearance(manifest, data.appearance);
  const intros = manifest.intros;
  const onlyIntro = intros.length === 1 ? intros[0] : undefined;

  // Solo los niveles que la colección distingue, del más intenso al más tranquilo.
  const levels = MOTION_LEVELS.filter((level) => manifest.motionLevels.includes(level));
  const level: MotionLevel = levels.includes(data.appearance.motion)
    ? data.appearance.motion
    : (levels[0] ?? 'minimo');

  const music = data.appearance.music;
  const musicOn = music !== undefined;
  const [chosenSource, setChosenSource] = useState<MusicSource | null>(null);
  const source: MusicSource = chosenSource ?? (isLocalFile(music?.src) ? 'file' : 'link');
  const [fileStatus, setFileStatus] = useState<FileStatus>('idle');
  const hasFile = isLocalFile(music?.src);

  const setMusic = (patch: { src?: string; title?: string }) =>
    setAppearance({ music: { ...music, ...patch } });

  const onFile = async ([file]: File[]) => {
    if (!file) return;
    if (!file.type.startsWith('audio/')) return setFileStatus('not-audio');
    if (file.size > AUDIO_MAX_BYTES) return setFileStatus('too-large');
    setFileStatus('saving');
    const src = await saveMusicFile(file);
    if (!src) return setFileStatus('error');
    const saved = setAppearance({
      music: { ...music, src, title: music?.title || titleFromFile(file.name) || undefined },
    });
    setFileStatus(saved ? 'saved' : 'error');
  };

  const fileMessage: Record<Exclude<FileStatus, 'idle' | 'saving' | 'saved'>, string> = {
    'not-audio': t('motion.music.fileNotAudio'),
    'too-large': t('motion.music.fileTooLarge', {
      megabytes: Math.round(AUDIO_MAX_BYTES / (1024 * 1024)),
    }),
    error: t('motion.music.fileError'),
  };

  return (
    <StepBody testId="studio-step-motion">
      <Block title={t('motion.intro.title')} testId="motion-intro">
        {onlyIntro ? (
          <p className="text-paper-2 text-[0.95rem] leading-snug" data-testid="motion-intro-single">
            {t('motion.intro.single', { name: onlyIntro.name[uiLocale] })}
          </p>
        ) : (
          <RadioCards
            label={t('motion.intro.groupLabel')}
            value={intro}
            onChange={(id) => {
              setAppearance({ intro: id });
              replayIntro();
            }}
            className="flex flex-col gap-2"
            options={intros.map((option) => ({
              value: option.id,
              testId: `motion-intro-${option.id}`,
              render: (selected: boolean) => (
                <span className="flex items-center justify-between gap-3">
                  <span className="text-paper text-base">{option.name[uiLocale]}</span>
                  {selected ? <Badge tone="gold">{t('common.inUse')}</Badge> : null}
                </span>
              ),
            }))}
          />
        )}
        <Button onClick={replayIntro} data-testid="motion-replay" className="self-start">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path
              d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {t('motion.intro.replay')}
        </Button>
      </Block>

      <Block title={t('motion.level.title')} testId="motion-level">
        <Segmented
          label={t('motion.level.title')}
          hideLabel
          block
          value={level}
          onChange={(next) => setAppearance({ motion: next })}
          testId="motion-level"
          options={levels.map((option) => ({
            value: option,
            label: t(`motion.level.${option}`),
          }))}
        />
        <dl className="flex flex-col gap-2">
          {levels.map((option) => (
            <div
              key={option}
              className={cx(
                'flex flex-col gap-0.5 border-l-2 pl-3 transition-colors',
                option === level ? 'border-gold' : 'border-line',
              )}
            >
              <dt
                className={cx(
                  'text-sm font-medium',
                  option === level ? 'text-paper' : 'text-paper-2',
                )}
              >
                {t(`motion.level.${option}`)}
              </dt>
              <dd className={hintClass}>{t(`motion.level.${option}Hint`)}</dd>
            </div>
          ))}
        </dl>
        <p className={hintClass}>{t('motion.level.note')}</p>
      </Block>

      <Block title={t('motion.music.title')} lede={t('motion.music.lede')} testId="motion-music">
        <Notice tone="warning" testId="music-rights">
          {t('motion.music.rights')}
        </Notice>
        <Toggle
          label={t('motion.music.toggle')}
          checked={musicOn}
          onChange={(on) => {
            setFileStatus('idle');
            setChosenSource(null);
            setAppearance({ music: on ? {} : undefined });
          }}
          testId="music-toggle"
        />

        {musicOn ? (
          <div className="flex flex-col gap-4">
            <Segmented
              label={t('motion.music.source')}
              value={source}
              onChange={setChosenSource}
              testId="music-source"
              options={[
                { value: 'link', label: t('motion.music.sourceLink') },
                { value: 'file', label: t('motion.music.sourceFile') },
              ]}
            />

            {source === 'link' ? (
              <TextInput
                label={t('motion.music.url')}
                type="url"
                inputMode="url"
                autoComplete="off"
                value={hasFile ? '' : (music?.src ?? '')}
                onChange={(text) => {
                  const url = text.trim();
                  if (url === '') return setMusic({ src: undefined });
                  return isHttpUrl(url) && url.length <= 2000 ? setMusic({ src: url }) : false;
                }}
                hint={t('motion.music.urlHint')}
                invalidMessage={t('motion.music.urlInvalid')}
                placeholder="https://"
                testId="music-url"
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className={labelClass}>{t('motion.music.file')}</span>
                <FileButton
                  accept="audio/*"
                  onFiles={onFile}
                  disabled={fileStatus === 'saving'}
                  testId="music-file"
                  describedBy={fileHintId}
                  className="self-start"
                >
                  {hasFile ? t('motion.music.fileReplace') : t('motion.music.fileChoose')}
                </FileButton>
                <p id={fileHintId} className={hintClass}>
                  {t('motion.music.fileHint')}
                </p>
                <p role="status" className={hintClass} data-testid="music-file-status">
                  {fileStatus === 'saving'
                    ? t('motion.music.fileSaving')
                    : hasFile
                      ? t('motion.music.fileSaved')
                      : ''}
                </p>
                {fileStatus === 'not-audio' ||
                fileStatus === 'too-large' ||
                fileStatus === 'error' ? (
                  <p role="alert" className={errorClass} data-testid="music-file-error">
                    {fileMessage[fileStatus]}
                  </p>
                ) : null}
              </div>
            )}

            <TextInput
              label={t('motion.music.songTitle')}
              value={music?.title ?? ''}
              onChange={(text) => setMusic({ title: text.trim() === '' ? undefined : text })}
              hint={t('motion.music.songTitleHint')}
              maxLength={120}
              testId="music-title"
            />
          </div>
        ) : null}
      </Block>
    </StepBody>
  );
}
