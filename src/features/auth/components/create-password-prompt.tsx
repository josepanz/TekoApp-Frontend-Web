'use client';

import { KeyRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useRequestLinkMutation } from '../hooks';

// Login de una cuenta sin contraseña: manda al correo ingresado el link para crearla.
export function CreatePasswordPrompt({ email }: { email: string }) {
  const t = useTranslations('auth.login.requiredPassword');
  const tRequest = useTranslations('auth.links.request');
  const mutation = useRequestLinkMutation('set');

  return (
    <Alert>
      <KeyRound />
      <AlertDescription className="flex flex-col items-start gap-2">
        <span>{t('description')}</span>
        {mutation.isSuccess ? (
          <span role="status">{tRequest('sent')}</span>
        ) : (
          <>
            {mutation.isError && <span>{tRequest('error')}</span>}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(email)}
            >
              {mutation.isPending ? tRequest('submitting') : t('send')}
            </Button>
          </>
        )}
      </AlertDescription>
    </Alert>
  );
}
