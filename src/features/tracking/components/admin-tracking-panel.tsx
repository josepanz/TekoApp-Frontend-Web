'use client';

import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProfessionalTrackingCard } from './professional-tracking-card';

// Staff sigue a un profesional por su id numerico (el mismo `professionalId` que emite el WebSocket).
export function AdminTrackingPanel() {
  const t = useTranslations('tracking.admin');
  const [draft, setDraft] = useState('');
  const [professionalId, setProfessionalId] = useState<number | null>(null);
  const invalid = draft !== '' && !/^[1-9]\d{0,9}$/.test(draft);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (/^[1-9]\d{0,9}$/.test(draft)) setProfessionalId(Number(draft));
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
            inputMode="numeric"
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
      {professionalId !== null && (
        <ProfessionalTrackingCard
          key={professionalId}
          professionalId={professionalId}
        />
      )}
    </section>
  );
}
