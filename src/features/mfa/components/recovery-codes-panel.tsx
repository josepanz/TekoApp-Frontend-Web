'use client';

import { Copy, Download, TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface RecoveryCodesPanelProps {
  codes: string[];
  onDone: () => void;
}

/** Los códigos se muestran una sola vez: no se puede salir sin confirmar que se guardaron. */
export function RecoveryCodesPanel({ codes, onDone }: RecoveryCodesPanelProps) {
  const t = useTranslations('mfa');
  const [saved, setSaved] = useState(false);
  const text = `${codes.join('\n')}\n`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('codes.copied'));
    } catch {
      toast.error(t('errors.copy'));
    }
  }

  function download() {
    const url = URL.createObjectURL(
      new Blob([text], { type: 'text/plain;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tekoapp-codigos-de-recuperacion.txt';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-heading text-lg font-semibold">{t('codes.title')}</h2>
      {/* Sin la variante `warning`: su texto no llega a contraste AA en tema oscuro. */}
      <Alert>
        <TriangleAlert />
        <AlertDescription className="text-foreground">
          {t('codes.warning')}
        </AlertDescription>
      </Alert>
      <ul
        aria-label={t('codes.listLabel')}
        className="bg-muted grid grid-cols-2 gap-2 rounded-md p-4 font-mono text-sm"
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void copy()}>
          <Copy aria-hidden="true" />
          {t('codes.copy')}
        </Button>
        <Button type="button" variant="outline" onClick={download}>
          <Download aria-hidden="true" />
          {t('codes.download')}
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="mfa-codes-saved"
          checked={saved}
          onCheckedChange={(checked) => setSaved(checked === true)}
        />
        <Label htmlFor="mfa-codes-saved" className="font-normal">
          {t('codes.confirm')}
        </Label>
      </div>
      <Button
        type="button"
        className="self-start"
        disabled={!saved}
        onClick={onDone}
      >
        {t('codes.done')}
      </Button>
    </div>
  );
}
