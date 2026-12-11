'use client';

import { FileSignature } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useGenerateContractMutation } from '@/features/budgets/hooks';

// `generate-contract` es idempotente en el backend (devuelve el contrato existente), así que el
// mismo botón sirve para crearlo la primera vez y para volver a encontrarlo después.
export function ServiceContractAction({ optionId }: { optionId: string }) {
  const t = useTranslations('serviceHub.contract');
  const router = useRouter();
  const mutation = useGenerateContractMutation();

  return (
    <div className="bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
      <p className="text-sm">{t('chosenHint')}</p>
      <Button
        disabled={mutation.isPending}
        onClick={() =>
          mutation.mutate(optionId, {
            onSuccess: (contract) =>
              router.push(`/mis-contratos/${contract.referenceId}`),
          })
        }
      >
        <FileSignature />
        {mutation.isPending ? t('generating') : t('generate')}
      </Button>
    </div>
  );
}
