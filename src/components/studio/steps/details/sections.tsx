'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import {
  GIFT_KINDS,
  VENUE_KINDS,
  type EventData,
  type LocalizedText,
  type Person,
} from '@/collections/_contract/schema';
import { useStudio } from '@/components/studio/StudioProvider';
import { Button, hintClass, Section, Select, TextInput, Toggle } from '@/components/studio/ui';

import { AddButton, ItemCard, LocalizedInput, moveItem, newId, optional, useEdit } from './helpers';

/** Topes del esquema `EventData`, para apagar "Agregar" al llegar. */
const MAX = {
  venues: 6,
  milestones: 12,
  schedule: 24,
  tips: 8,
  lodging: 8,
  gifts: 8,
  notes: 16,
  parents: 6,
  people: 24,
} as const;

/** Zonas horarias que van primero en la lista: Estados Unidos y México. */
const COMMON_TIME_ZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Phoenix',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'America/Puerto_Rico',
  'America/Mexico_City',
  'America/Monterrey',
  'America/Cancun',
  'America/Chihuahua',
  'America/Hermosillo',
  'America/Tijuana',
];

function timeZoneOptions(current: string): { value: string; label: string }[] {
  let all: string[] = [];
  try {
    all = Intl.supportedValuesOf('timeZone');
  } catch {
    // Navegadores viejos: quedan las comunes.
  }
  const known = new Set(all);
  const common = COMMON_TIME_ZONES.filter((zone) => all.length === 0 || known.has(zone));
  const rest = all.filter((zone) => !common.includes(zone));
  const zones = [...common, ...rest];
  if (!zones.includes(current)) zones.unshift(current);
  return zones.map((zone) => ({ value: zone, label: zone.replaceAll('_', ' ') }));
}

type SectionsData = EventData['sections'];
type ToggleableSection = 'story' | 'schedule' | 'dressCode' | 'lodging' | 'gifts' | 'notes';

/** Interruptor "Mostrar esta sección" y, si está encendida, su título propio. */
function SectionSwitch({ id }: { id: ToggleableSection }) {
  const t = useTranslations('Studio.details.common');
  const { data } = useStudio();
  const edit = useEdit();
  const section = data.sections[id];
  return (
    <>
      <Toggle
        label={t('show')}
        checked={section.enabled}
        onChange={(enabled) => edit((next) => void (next.sections[id].enabled = enabled))}
        testId={`studio-details-${id}-enabled`}
      />
      {section.enabled ? (
        <LocalizedInput
          label={t('heading')}
          hint={t('headingHint')}
          value={section.heading}
          onChange={(heading) => edit((next) => void (next.sections[id].heading = heading))}
        />
      ) : null}
    </>
  );
}

const useBadge = () => {
  const t = useTranslations('Studio.details.common');
  return (enabled: boolean) => (enabled ? t('on') : t('off'));
};

// ── Lo esencial ─────────────────────────────────────────────────────────────

export function BasicsSection() {
  const t = useTranslations('Studio.details.basics');
  const tErrors = useTranslations('Studio.details.errors');
  const tTypes = useTranslations('EventTypes');
  const { data, manifest, uiLocale } = useStudio();
  const edit = useEdit();
  const zones = useMemo(() => timeZoneOptions(data.timeZone), [data.timeZone]);

  return (
    <Section title={t('title')} defaultOpen testId="studio-details-basics">
      {manifest.eventTypes.length > 1 ? (
        <Select
          label={t('type')}
          value={data.type}
          options={manifest.eventTypes.map((type) => ({ value: type, label: tTypes(type) }))}
          onChange={(type) => edit((next) => void (next.type = type))}
          testId="studio-details-type"
        />
      ) : (
        <p className={hintClass}>
          {t('typeFixed', {
            collection: manifest.name[uiLocale],
            type: tTypes(manifest.eventTypes[0] ?? data.type),
          })}
        </p>
      )}
      <LocalizedInput
        label={t('eventTitle')}
        hint={t('eventTitleHint')}
        value={data.title}
        required
        onChange={(title) => edit((next) => void (next.title = title ?? {}))}
        testId="studio-details-title"
      />
      <div className="grid grid-cols-2 gap-3">
        <TextInput
          label={t('date')}
          type="date"
          value={data.date}
          invalidMessage={tErrors('date')}
          onChange={(date) => edit((next) => void (next.date = date))}
          testId="studio-details-date"
        />
        <TextInput
          label={t('time')}
          type="time"
          value={data.time}
          invalidMessage={tErrors('time')}
          onChange={(time) => edit((next) => void (next.time = time))}
          testId="studio-details-time"
        />
      </div>
      <Select
        label={t('timeZone')}
        hint={t('timeZoneHint')}
        value={data.timeZone}
        options={zones}
        onChange={(timeZone) => edit((next) => void (next.timeZone = timeZone))}
        testId="studio-details-timezone"
      />
      <LocalizedInput
        label={t('place')}
        hint={t('placeHint')}
        value={data.place}
        onChange={(place) => edit((next) => void (next.place = place))}
        testId="studio-details-place"
      />
      <Toggle
        label={t('countdown')}
        checked={data.sections.countdown.enabled}
        onChange={(enabled) => edit((next) => void (next.sections.countdown.enabled = enabled))}
      />
    </Section>
  );
}

// ── Quién celebra ───────────────────────────────────────────────────────────

export function HostsSection() {
  const t = useTranslations('Studio.details.hosts');
  const tErrors = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const edit = useEdit();
  const people = data.protagonists;

  return (
    <Section
      title={t('title')}
      summary={people.map((person) => person.name).join(' & ')}
      defaultOpen
      testId="studio-details-hosts"
    >
      {people.map((person, index) => (
        <ItemCard
          key={index}
          title={t('person', { number: index + 1 })}
          onRemove={
            index > 0 ? () => edit((next) => void next.protagonists.splice(index, 1)) : undefined
          }
          testId={`studio-details-host-${index}`}
        >
          <TextInput
            label={t('first')}
            hint={index === 0 ? t('firstHint') : undefined}
            value={person.name}
            maxLength={60}
            invalidMessage={tErrors('required')}
            onChange={(name) =>
              edit((next) => {
                const target = next.protagonists[index];
                if (target) target.name = name;
              })
            }
            testId={`studio-details-host-${index}-name`}
          />
          <TextInput
            label={t('last')}
            value={person.lastName ?? ''}
            maxLength={80}
            onChange={(lastName) =>
              edit((next) => {
                const target = next.protagonists[index];
                if (target) target.lastName = optional(lastName);
              })
            }
          />
        </ItemCard>
      ))}
      {people.length < 2 ? (
        <Button
          className="self-start"
          onClick={() =>
            edit((next) => void next.protagonists.push({ name: t('person', { number: 2 }) }))
          }
          data-testid="studio-details-host-add"
        >
          {t('addSecond')}
        </Button>
      ) : null}
    </Section>
  );
}

// ── Lugares ─────────────────────────────────────────────────────────────────

export function VenuesSection() {
  const t = useTranslations('Studio.details.venues');
  const tCommon = useTranslations('Studio.details.common');
  const tErrors = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const edit = useEdit();
  const venues = data.venues;

  return (
    <Section
      title={t('title')}
      badge={tCommon('count', { count: venues.length })}
      testId="studio-details-venues"
    >
      {venues.length === 0 ? <p className={hintClass}>{t('empty')}</p> : null}
      {venues.map((venue, index) => {
        const patch = (mutate: (target: EventData['venues'][number]) => void) =>
          edit((next) => {
            const target = next.venues[index];
            if (target) mutate(target);
          });
        return (
          <ItemCard
            key={venue.id}
            title={t('item', { number: index + 1 })}
            testId={`studio-details-venue-${index}`}
            isFirst={index === 0}
            isLast={index === venues.length - 1}
            onMove={(direction) => edit((next) => moveItem(next.venues, index, direction))}
            onRemove={() =>
              edit((next) => {
                next.venues.splice(index, 1);
                // El itinerario no puede apuntar a un lugar que ya no existe.
                for (const item of next.sections.schedule.items) {
                  if (item.venueId === venue.id) item.venueId = undefined;
                }
              })
            }
          >
            <Select
              label={t('kind')}
              value={venue.kind}
              options={VENUE_KINDS.map((kind) => ({ value: kind, label: t(`kinds.${kind}`) }))}
              onChange={(kind) => patch((target) => void (target.kind = kind))}
            />
            <TextInput
              label={t('name')}
              value={venue.name}
              maxLength={140}
              invalidMessage={tErrors('required')}
              onChange={(name) => patch((target) => void (target.name = name))}
              testId={`studio-details-venue-${index}-name`}
            />
            <TextInput
              label={t('address')}
              value={venue.address ?? ''}
              maxLength={240}
              multiline
              rows={2}
              onChange={(address) => patch((target) => void (target.address = optional(address)))}
            />
            <TextInput
              label={t('time')}
              type="time"
              value={venue.time ?? ''}
              invalidMessage={tErrors('time')}
              onChange={(time) => patch((target) => void (target.time = optional(time)))}
            />
            <TextInput
              label={t('mapUrl')}
              hint={t('mapUrlHint')}
              type="url"
              inputMode="url"
              value={venue.mapUrl ?? ''}
              invalidMessage={tErrors('url')}
              onChange={(mapUrl) => patch((target) => void (target.mapUrl = optional(mapUrl)))}
            />
            <LocalizedInput
              label={t('note')}
              value={venue.note}
              multiline
              rows={2}
              onChange={(note) => patch((target) => void (target.note = note))}
            />
          </ItemCard>
        );
      })}
      <AddButton
        label={t('add')}
        count={venues.length}
        max={MAX.venues}
        testId="studio-details-venue-add"
        onClick={() =>
          edit(
            (next) =>
              void next.venues.push({
                id: newId('lugar'),
                kind: next.venues.length === 0 ? 'religious' : 'reception',
                name: t('item', { number: next.venues.length + 1 }),
              }),
          )
        }
      />
      {venues.length > 0 ? (
        <>
          <LocalizedInput
            label={tCommon('heading')}
            hint={tCommon('headingHint')}
            value={data.sections.venues.heading}
            onChange={(heading) => edit((next) => void (next.sections.venues.heading = heading))}
          />
          <LocalizedInput
            label={t('generalNote')}
            hint={t('generalNoteHint')}
            value={data.sections.venues.note}
            multiline
            onChange={(note) => edit((next) => void (next.sections.venues.note = note))}
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Texto de la invitación ──────────────────────────────────────────────────

export function InvitationSection() {
  const t = useTranslations('Studio.details.invitation');
  const { data } = useStudio();
  const edit = useEdit();

  return (
    <Section title={t('title')} testId="studio-details-invitation">
      <LocalizedInput
        label={t('tagline')}
        hint={t('taglineHint')}
        value={data.invitation.tagline}
        onChange={(tagline) => edit((next) => void (next.invitation.tagline = tagline))}
        testId="studio-details-tagline"
      />
      <LocalizedInput
        label={t('message')}
        hint={t('messageHint')}
        value={data.invitation.message}
        multiline
        rows={5}
        onChange={(message) => edit((next) => void (next.invitation.message = message))}
        testId="studio-details-message"
      />
      <LocalizedInput
        label={t('siteIntro')}
        value={data.site.intro}
        multiline
        onChange={(intro) => edit((next) => void (next.site.intro = intro))}
      />
    </Section>
  );
}

// ── Historia ────────────────────────────────────────────────────────────────

export function StorySection() {
  const t = useTranslations('Studio.details.story');
  const tCommon = useTranslations('Studio.details.common');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const story = data.sections.story;

  return (
    <Section title={t('title')} badge={badge(story.enabled)} testId="studio-details-story">
      <SectionSwitch id="story" />
      {story.enabled ? (
        <>
          <LocalizedInput
            label={tCommon('intro')}
            value={story.intro}
            multiline
            onChange={(intro) => edit((next) => void (next.sections.story.intro = intro))}
          />
          {story.milestones.map((milestone, index) => {
            const patch = (mutate: (target: SectionsData['story']['milestones'][number]) => void) =>
              edit((next) => {
                const target = next.sections.story.milestones[index];
                if (target) mutate(target);
              });
            return (
              <ItemCard
                key={index}
                title={t('item', { number: index + 1 })}
                isFirst={index === 0}
                isLast={index === story.milestones.length - 1}
                onMove={(direction) =>
                  edit((next) => moveItem(next.sections.story.milestones, index, direction))
                }
                onRemove={() =>
                  edit((next) => void next.sections.story.milestones.splice(index, 1))
                }
              >
                <TextInput
                  label={t('label')}
                  hint={t('labelHint')}
                  value={milestone.label ?? ''}
                  maxLength={24}
                  onChange={(label) => patch((target) => void (target.label = optional(label)))}
                />
                <LocalizedInput
                  label={tCommon('title')}
                  value={milestone.title}
                  onChange={(title) => patch((target) => void (target.title = title ?? {}))}
                />
                <LocalizedInput
                  label={tCommon('text')}
                  value={milestone.text}
                  multiline
                  onChange={(text) => patch((target) => void (target.text = text))}
                />
              </ItemCard>
            );
          })}
          <AddButton
            label={t('add')}
            count={story.milestones.length}
            max={MAX.milestones}
            onClick={() => edit((next) => void next.sections.story.milestones.push({ title: {} }))}
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Itinerario ──────────────────────────────────────────────────────────────

export function ScheduleSection() {
  const t = useTranslations('Studio.details.schedule');
  const tCommon = useTranslations('Studio.details.common');
  const tErrors = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const schedule = data.sections.schedule;
  const venueOptions = [
    { value: '', label: t('venueNone') },
    ...data.venues.map((venue) => ({ value: venue.id, label: venue.name })),
  ];

  return (
    <Section title={t('title')} badge={badge(schedule.enabled)} testId="studio-details-schedule">
      <SectionSwitch id="schedule" />
      {schedule.enabled ? (
        <>
          {schedule.items.map((item, index) => {
            const patch = (mutate: (target: SectionsData['schedule']['items'][number]) => void) =>
              edit((next) => {
                const target = next.sections.schedule.items[index];
                if (target) mutate(target);
              });
            return (
              <ItemCard
                key={index}
                title={t('item', { number: index + 1 })}
                isFirst={index === 0}
                isLast={index === schedule.items.length - 1}
                onMove={(direction) =>
                  edit((next) => moveItem(next.sections.schedule.items, index, direction))
                }
                onRemove={() => edit((next) => void next.sections.schedule.items.splice(index, 1))}
              >
                <div className="grid grid-cols-[7.5rem_1fr] gap-3">
                  <TextInput
                    label={tCommon('time')}
                    type="time"
                    value={item.time}
                    invalidMessage={tErrors('time')}
                    onChange={(time) => patch((target) => void (target.time = time))}
                  />
                  <LocalizedInput
                    label={t('what')}
                    value={item.title}
                    onChange={(title) => patch((target) => void (target.title = title ?? {}))}
                  />
                </div>
                <LocalizedInput
                  label={tCommon('detail')}
                  value={item.detail}
                  multiline
                  rows={2}
                  onChange={(detail) => patch((target) => void (target.detail = detail))}
                />
                {data.venues.length > 0 ? (
                  <Select
                    label={t('venue')}
                    value={item.venueId ?? ''}
                    options={venueOptions}
                    onChange={(venueId) =>
                      patch((target) => void (target.venueId = venueId || undefined))
                    }
                  />
                ) : null}
                <Toggle
                  label={t('highlight')}
                  checked={Boolean(item.highlight)}
                  onChange={(highlight) =>
                    patch((target) => void (target.highlight = highlight || undefined))
                  }
                />
              </ItemCard>
            );
          })}
          <AddButton
            label={t('add')}
            count={schedule.items.length}
            max={MAX.schedule}
            onClick={() =>
              edit(
                (next) =>
                  void next.sections.schedule.items.push({
                    time: next.sections.schedule.items.at(-1)?.time ?? next.time,
                    title: {},
                  }),
              )
            }
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Vestimenta ──────────────────────────────────────────────────────────────

export function DressCodeSection() {
  const t = useTranslations('Studio.details.dressCode');
  const tCommon = useTranslations('Studio.details.common');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const dress = data.sections.dressCode;

  return (
    <Section title={t('title')} badge={badge(dress.enabled)} testId="studio-details-dressCode">
      <SectionSwitch id="dressCode" />
      {dress.enabled ? (
        <>
          <LocalizedInput
            label={t('code')}
            hint={t('codeHint')}
            value={dress.code}
            onChange={(code) => edit((next) => void (next.sections.dressCode.code = code))}
          />
          <LocalizedInput
            label={tCommon('detail')}
            value={dress.detail}
            multiline
            onChange={(detail) => edit((next) => void (next.sections.dressCode.detail = detail))}
          />
          <p className="text-paper-2 text-sm font-medium">{t('tips')}</p>
          {dress.suggestions.map((suggestion: LocalizedText, index) => (
            <ItemCard
              key={index}
              title={t('tip', { number: index + 1 })}
              onRemove={() =>
                edit((next) => void next.sections.dressCode.suggestions.splice(index, 1))
              }
            >
              <LocalizedInput
                label={tCommon('text')}
                value={suggestion}
                onChange={(text) =>
                  edit((next) => void (next.sections.dressCode.suggestions[index] = text ?? {}))
                }
              />
            </ItemCard>
          ))}
          <AddButton
            label={t('addTip')}
            count={dress.suggestions.length}
            max={MAX.tips}
            onClick={() => edit((next) => void next.sections.dressCode.suggestions.push({}))}
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Hospedaje ───────────────────────────────────────────────────────────────

export function LodgingSection() {
  const t = useTranslations('Studio.details.lodging');
  const tCommon = useTranslations('Studio.details.common');
  const tErrors = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const lodging = data.sections.lodging;

  return (
    <Section title={t('title')} badge={badge(lodging.enabled)} testId="studio-details-lodging">
      <SectionSwitch id="lodging" />
      {lodging.enabled ? (
        <>
          <LocalizedInput
            label={tCommon('intro')}
            value={lodging.intro}
            multiline
            onChange={(intro) => edit((next) => void (next.sections.lodging.intro = intro))}
          />
          {lodging.items.map((item, index) => {
            const patch = (mutate: (target: SectionsData['lodging']['items'][number]) => void) =>
              edit((next) => {
                const target = next.sections.lodging.items[index];
                if (target) mutate(target);
              });
            return (
              <ItemCard
                key={index}
                title={t('item', { number: index + 1 })}
                isFirst={index === 0}
                isLast={index === lodging.items.length - 1}
                onMove={(direction) =>
                  edit((next) => moveItem(next.sections.lodging.items, index, direction))
                }
                onRemove={() => edit((next) => void next.sections.lodging.items.splice(index, 1))}
              >
                <TextInput
                  label={tCommon('name')}
                  value={item.name}
                  maxLength={140}
                  invalidMessage={tErrors('required')}
                  onChange={(name) => patch((target) => void (target.name = name))}
                />
                <LocalizedInput
                  label={tCommon('detail')}
                  value={item.detail}
                  multiline
                  rows={2}
                  onChange={(detail) => patch((target) => void (target.detail = detail))}
                />
                <TextInput
                  label={t('code')}
                  value={item.code ?? ''}
                  maxLength={40}
                  onChange={(code) => patch((target) => void (target.code = optional(code)))}
                />
                <TextInput
                  label={t('url')}
                  hint={tCommon('linkHint')}
                  type="url"
                  inputMode="url"
                  value={item.url ?? ''}
                  invalidMessage={tErrors('url')}
                  onChange={(url) => patch((target) => void (target.url = optional(url)))}
                />
              </ItemCard>
            );
          })}
          <AddButton
            label={t('add')}
            count={lodging.items.length}
            max={MAX.lodging}
            onClick={() =>
              edit(
                (next) =>
                  void next.sections.lodging.items.push({
                    name: t('item', { number: next.sections.lodging.items.length + 1 }),
                  }),
              )
            }
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Regalos ─────────────────────────────────────────────────────────────────

export function GiftsSection() {
  const t = useTranslations('Studio.details.gifts');
  const tCommon = useTranslations('Studio.details.common');
  const tErrors = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const gifts = data.sections.gifts;

  return (
    <Section title={t('title')} badge={badge(gifts.enabled)} testId="studio-details-gifts">
      <SectionSwitch id="gifts" />
      {gifts.enabled ? (
        <>
          <LocalizedInput
            label={tCommon('intro')}
            value={gifts.intro}
            multiline
            onChange={(intro) => edit((next) => void (next.sections.gifts.intro = intro))}
          />
          {gifts.items.map((item, index) => {
            const patch = (mutate: (target: SectionsData['gifts']['items'][number]) => void) =>
              edit((next) => {
                const target = next.sections.gifts.items[index];
                if (target) mutate(target);
              });
            return (
              <ItemCard
                key={index}
                title={t('item', { number: index + 1 })}
                isFirst={index === 0}
                isLast={index === gifts.items.length - 1}
                onMove={(direction) =>
                  edit((next) => moveItem(next.sections.gifts.items, index, direction))
                }
                onRemove={() => edit((next) => void next.sections.gifts.items.splice(index, 1))}
              >
                <Select
                  label={t('kind')}
                  value={item.kind}
                  options={GIFT_KINDS.map((kind) => ({ value: kind, label: t(`kinds.${kind}`) }))}
                  onChange={(kind) => patch((target) => void (target.kind = kind))}
                />
                <LocalizedInput
                  label={tCommon('title')}
                  value={item.title}
                  onChange={(title) => patch((target) => void (target.title = title ?? {}))}
                />
                <LocalizedInput
                  label={tCommon('detail')}
                  value={item.detail}
                  multiline
                  rows={2}
                  onChange={(detail) => patch((target) => void (target.detail = detail))}
                />
                <TextInput
                  label={tCommon('link')}
                  hint={tCommon('linkHint')}
                  type="url"
                  inputMode="url"
                  value={item.url ?? ''}
                  invalidMessage={tErrors('url')}
                  onChange={(url) => patch((target) => void (target.url = optional(url)))}
                />
              </ItemCard>
            );
          })}
          <AddButton
            label={t('add')}
            count={gifts.items.length}
            max={MAX.gifts}
            onClick={() =>
              edit((next) => void next.sections.gifts.items.push({ kind: 'registry', title: {} }))
            }
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Notas y preguntas ───────────────────────────────────────────────────────

export function NotesSection() {
  const t = useTranslations('Studio.details.notes');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const notes = data.sections.notes;

  return (
    <Section title={t('title')} badge={badge(notes.enabled)} testId="studio-details-notes">
      <SectionSwitch id="notes" />
      {notes.enabled ? (
        <>
          {notes.items.map((item, index) => {
            const patch = (mutate: (target: SectionsData['notes']['items'][number]) => void) =>
              edit((next) => {
                const target = next.sections.notes.items[index];
                if (target) mutate(target);
              });
            return (
              <ItemCard
                key={index}
                title={t('item', { number: index + 1 })}
                isFirst={index === 0}
                isLast={index === notes.items.length - 1}
                onMove={(direction) =>
                  edit((next) => moveItem(next.sections.notes.items, index, direction))
                }
                onRemove={() => edit((next) => void next.sections.notes.items.splice(index, 1))}
              >
                <LocalizedInput
                  label={t('question')}
                  value={item.title}
                  onChange={(title) => patch((target) => void (target.title = title ?? {}))}
                />
                <LocalizedInput
                  label={t('answer')}
                  value={item.text}
                  multiline
                  onChange={(text) => patch((target) => void (target.text = text ?? {}))}
                />
              </ItemCard>
            );
          })}
          <AddButton
            label={t('add')}
            count={notes.items.length}
            max={MAX.notes}
            onClick={() =>
              edit((next) => void next.sections.notes.items.push({ title: {}, text: {} }))
            }
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Cierre ──────────────────────────────────────────────────────────────────

export function ClosingSection() {
  const t = useTranslations('Studio.details.closing');
  const tCommon = useTranslations('Studio.details.common');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const closing = data.sections.closing;

  return (
    <Section title={t('title')} badge={badge(closing.enabled)} testId="studio-details-closing">
      <Toggle
        label={tCommon('show')}
        checked={closing.enabled}
        onChange={(enabled) => edit((next) => void (next.sections.closing.enabled = enabled))}
      />
      {closing.enabled ? (
        <>
          <LocalizedInput
            label={t('message')}
            value={closing.message}
            multiline
            onChange={(message) => edit((next) => void (next.sections.closing.message = message))}
          />
          <LocalizedInput
            label={t('signature')}
            value={closing.signature}
            onChange={(signature) =>
              edit((next) => void (next.sections.closing.signature = signature))
            }
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Confirmación de asistencia ──────────────────────────────────────────────

export function RsvpSection() {
  const t = useTranslations('Studio.details.rsvp');
  const tErrors = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const edit = useEdit();
  const badge = useBadge();
  const rsvp = data.rsvp;

  return (
    <Section title={t('title')} badge={badge(rsvp.enabled)} testId="studio-details-rsvp">
      <Toggle
        label={t('enabled')}
        checked={rsvp.enabled}
        onChange={(enabled) => edit((next) => void (next.rsvp.enabled = enabled))}
        testId="studio-details-rsvp-enabled"
      />
      {rsvp.enabled ? (
        <>
          <TextInput
            label={t('deadline')}
            hint={t('deadlineHint')}
            type="date"
            value={rsvp.deadline ?? ''}
            max={data.date}
            invalidMessage={tErrors('date')}
            onChange={(deadline) => edit((next) => void (next.rsvp.deadline = optional(deadline)))}
            testId="studio-details-rsvp-deadline"
          />
          <Toggle
            label={t('askDiet')}
            checked={rsvp.askDiet}
            onChange={(askDiet) => edit((next) => void (next.rsvp.askDiet = askDiet))}
          />
          <Toggle
            label={t('askMessage')}
            checked={rsvp.askMessage}
            onChange={(askMessage) => edit((next) => void (next.rsvp.askMessage = askMessage))}
          />
        </>
      ) : null}
    </Section>
  );
}

// ── Familia y corte ─────────────────────────────────────────────────────────

const PEOPLE_GROUPS = ['parents', 'godparents', 'damas', 'chambelanes'] as const;
type PeopleGroup = (typeof PEOPLE_GROUPS)[number];

function PeopleList({ group }: { group: PeopleGroup }) {
  const t = useTranslations('Studio.details.family');
  const tCommon = useTranslations('Studio.details.common');
  const tErrors = useTranslations('Studio.details.errors');
  const { data } = useStudio();
  const edit = useEdit();
  const people: Person[] = data[group];
  const groupName = t(group);

  return (
    <div className="flex flex-col gap-3" data-testid={`studio-details-${group}`}>
      <p className="text-paper-2 text-sm font-medium">{groupName}</p>
      {people.map((person, index) => (
        <ItemCard
          key={index}
          title={t('person', { group: groupName, number: index + 1 })}
          onRemove={() => edit((next) => void next[group].splice(index, 1))}
        >
          <TextInput
            label={tCommon('name')}
            value={person.name}
            maxLength={120}
            invalidMessage={tErrors('required')}
            onChange={(name) =>
              edit((next) => {
                const target = next[group][index];
                if (target) target.name = name;
              })
            }
          />
          <LocalizedInput
            label={t('role')}
            hint={t('roleHint')}
            value={person.role}
            onChange={(role) =>
              edit((next) => {
                const target = next[group][index];
                if (target) target.role = role;
              })
            }
          />
        </ItemCard>
      ))}
      <AddButton
        label={t('add')}
        count={people.length}
        max={group === 'parents' ? MAX.parents : MAX.people}
        onClick={() => edit((next) => void next[group].push({ name: tCommon('name') }))}
      />
    </div>
  );
}

export function FamilySection() {
  const t = useTranslations('Studio.details.family');
  const tCommon = useTranslations('Studio.details.common');
  const { data } = useStudio();
  // Damas y chambelanes son de XV años y Sweet 16; en otro evento solo salen si ya hay alguno.
  const court = data.type === 'quince' || data.type === 'sweet16';
  const groups = PEOPLE_GROUPS.filter(
    (group) => court || group === 'parents' || group === 'godparents' || data[group].length > 0,
  );
  const total = groups.reduce((sum, group) => sum + data[group].length, 0);

  return (
    <Section
      title={t('title')}
      badge={tCommon('count', { count: total })}
      testId="studio-details-family"
    >
      {groups.map((group) => (
        <PeopleList key={group} group={group} />
      ))}
    </Section>
  );
}
