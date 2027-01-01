'use client';

import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProfessionalTrackingCard } from './professional-tracking-card';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Staff sigue a un profesional por su `referenceId` (UUID): es lo que acepta `subscribeToProfessional`.
export function AdminTrackingPanel() {
  const t = useTranslations('tracking.admin');
  const [draft, setDraft] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const invalid = draft !== '' && !UUID_PATTERN.test(draft);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (UUID_PATTERN.test(draft)) setReferenceId(draft.toLowerCase());
  }

  return (
    <section
      aria-labelledby="admin-tracking-title"
      className="flex flex-col gap-3"
    >
      <h2
        id="admin-tracking-title"
        className="font-heading text-lg font-semibold"
      >
        {t('title')}
      </h2>
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="tracking-professional-id">{t('idLabel')}</Label>
          <Input
            id="tracking-professional-id"
            value={draft}
            aria-invalid={invalid}
            onChange={(e) => setDraft(e.target.value.trim())}
          />
          {invalid && (
            <p className="text-destructive text-sm" role="alert">
              {t('idInvalid')}
            </p>
          )}
        </div>
        <Button type="submit" disabled={draft === '' || invalid}>
          {t('follow')}
        </Button>
      </form>
      {referenceId !== null && (
        <ProfessionalTrackingCard
          key={referenceId}
          professionalReferenceId={referenceId}
        />
      )}
    </section>
  );
}
