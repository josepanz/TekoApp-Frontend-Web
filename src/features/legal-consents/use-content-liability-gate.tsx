'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import { getPendingConsents, isConsentRequiredError } from './api';
import { ConsentRequiredDialog } from './components/consent-required-dialog';
import { PENDING_KEY } from './hooks';

const CONTENT_LIABILITY = 'USER_CONTENT_LIABILITY_DISCLAIMER' as const;

export interface ContentLiabilityGate {
  /** Antes de crear contenido: si hay aviso pendiente pide la aceptación; si no, ejecuta. */
  guard: (action: () => void) => Promise<void>;
  /**
   * Para el `onError` de la mutación. Ante `403 CONSENT_REQUIRED` con el aviso pendiente abre el
   * diálogo (y reintenta la última acción al aceptar). Cualquier otro error se informa con un toast.
   */
  handleError: (error: unknown, fallbackMessage: string) => Promise<void>;
  /** Diálogo de aceptación; renderizarlo una vez en el componente que usa el gate. */
  dialog: ReactNode;
}

// Consentimiento `USER_CONTENT_LIABILITY_DISCLAIMER`: el backend exige haberlo aceptado para crear
// servicios y calificaciones (`403 CONSENT_REQUIRED`, el guard corre antes de validar el body). Si
// el flag está apagado o no hay versión publicada no hay pendiente y todo sigue igual. Un fallo al
// consultar los pendientes no bloquea: el backend es quien decide.
export function useContentLiabilityGate(): ContentLiabilityGate {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const retryRef = useRef<(() => void) | null>(null);

  async function hasPendingLiability(): Promise<boolean> {
    try {
      const pending = await queryClient.fetchQuery({
        queryKey: PENDING_KEY,
        queryFn: getPendingConsents,
        staleTime: 0,
      });
      return pending.some((v) => v.documentType === CONTENT_LIABILITY);
    } catch {
      return false;
    }
  }

  async function guard(action: () => void): Promise<void> {
    retryRef.current = action;
    if (await hasPendingLiability()) {
      setOpen(true);
      return;
    }
    action();
  }

  async function handleError(
    error: unknown,
    fallbackMessage: string,
  ): Promise<void> {
    if (isConsentRequiredError(error) && (await hasPendingLiability())) {
      setOpen(true);
      return;
    }
    toast.error(error instanceof ApiError ? error.message : fallbackMessage);
  }

  const dialog = (
    <ConsentRequiredDialog
      documentType={CONTENT_LIABILITY}
      open={open}
      onOpenChange={setOpen}
      onAccepted={() => {
        setOpen(false);
        retryRef.current?.();
      }}
    />
  );

  return { guard, handleError, dialog };
}
