'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useStudio } from '@/components/studio/StudioProvider';
import { Button, ConfirmDialog, hintClass, Notice } from '@/components/studio/ui';
import { localeNames } from '@/i18n/locales';

import {
  BasicsSection,
  ClosingSection,
  DressCodeSection,
  FamilySection,
  GiftsSection,
  HostsSection,
  InvitationSection,
  LodgingSection,
  NotesSection,
  RsvpSection,
  ScheduleSection,
  StorySection,
  VenuesSection,
} from './details/sections';
import { StepBody } from './shared-b/layout';

/**
 * Paso 2: los datos del evento. Cada campo guarda al escribir; si lo escrito no
 * sirve todavía, el campo lo dice y la vista previa conserva lo último válido.
 * Los textos se escriben aquí en el idioma principal; el otro, en "Idiomas".
 */
export default function DetailsStep() {
  const t = useTranslations('Studio.details');
  const { draft, data, fillWithSample } = useStudio();
  const [confirming, setConfirming] = useState(false);
  const [filled, setFilled] = useState(false);

  const fill = async () => {
    setConfirming(false);
    await fillWithSample();
    setFilled(true);
  };

  return (
    <StepBody testId="step-details">
      <div className="flex flex-col items-start gap-2">
        <Button
          onClick={() => (draft.fromSample ? void fill() : setConfirming(true))}
          data-testid="studio-details-fill"
        >
          {t('fill')}
        </Button>
        <p className={hintClass}>{t('fillHint')}</p>
        {filled ? (
          <Notice tone="success" live testId="studio-details-filled">
            {t('filled')}
          </Notice>
        ) : null}
      </div>

      {data.locales.length > 1 ? (
        <p className={hintClass}>{t('writingIn', { language: localeNames[data.primaryLocale] })}</p>
      ) : null}

      <div className="border-line flex flex-col border-b">
        <BasicsSection />
        <HostsSection />
        <VenuesSection />
        <InvitationSection />
        <StorySection />
        <ScheduleSection />
        <DressCodeSection />
        <LodgingSection />
        <GiftsSection />
        <NotesSection />
        <FamilySection />
        <ClosingSection />
        <RsvpSection />
      </div>

      <ConfirmDialog
        open={confirming}
        title={t('fillConfirm.title')}
        confirmLabel={t('fillConfirm.confirm')}
        cancelLabel={t('fillConfirm.cancel')}
        confirmVariant="danger"
        onConfirm={() => void fill()}
        onCancel={() => setConfirming(false)}
        testId="studio-details-fill-confirm"
      >
        <p>{t('fillConfirm.body')}</p>
      </ConfirmDialog>
    </StepBody>
  );
}
