'use client';

import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CategoryFormDialog } from '@/features/categories/components/category-form-dialog';
import { LegalDocumentVersionFormDialog } from '@/features/legal-document-versions/components/legal-document-version-form-dialog';
import { MaterialCatalogItemFormDialog } from '@/features/material-catalog/components/material-catalog-item-form-dialog';
import { ProfessionalDocumentTypeFormDialog } from '@/features/professional-document-types/components/professional-document-type-form-dialog';
import type { CreateDialog } from '../use-entries';
import { CommandPalette } from './command-palette';

const CREATE_DIALOGS = {
  category: CategoryFormDialog,
  material: MaterialCatalogItemFormDialog,
  documentType: ProfessionalDocumentTypeFormDialog,
  legalVersion: LegalDocumentVersionFormDialog,
} as const;

interface GlobalSearchProps {
  /** Los mismos permisos que filtran el sidebar. */
  permissions?: readonly string[];
  /** Identificador no personal del usuario, para guardar sus recientes. */
  userKey?: string;
}

// Paleta de comandos del panel (ver admin-global-search.md): pantallas, acciones, usuarios y
// profesionales. Atajo Ctrl/Cmd+K (dentro de la página queda libre en Chrome/Edge).
export function GlobalSearch({
  permissions = [],
  userKey = 'anonymous',
}: GlobalSearchProps) {
  const t = useTranslations('globalSearch');
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<CreateDialog | null>(null);
  const [restoreFocus, setRestoreFocus] = useState(true);
  const FormDialog = dialog && CREATE_DIALOGS[dialog];

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setRestoreFocus(true);
        setOpen(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('trigger')}
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => {
          setRestoreFocus(true);
          setOpen(true);
        }}
      >
        <Search />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="top-[10%] translate-y-0 motion-reduce:data-closed:animate-none motion-reduce:data-open:animate-none sm:max-w-lg"
          finalFocus={restoreFocus}
        >
          <DialogHeader>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>{t('description')}</DialogDescription>
          </DialogHeader>
          <CommandPalette
            permissions={permissions}
            userKey={userKey}
            onClose={(opensDialog) => {
              setRestoreFocus(!opensDialog);
              setOpen(false);
            }}
            onOpenDialog={setDialog}
          />
        </DialogContent>
      </Dialog>
      {FormDialog && (
        <FormDialog
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setDialog(null);
          }}
        />
      )}
    </>
  );
}
