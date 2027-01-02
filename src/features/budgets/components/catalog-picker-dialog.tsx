'use client';

import { BookOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useMaterialCatalogQuery } from '@/features/material-catalog/hooks';
import type { MaterialCatalogItem } from '@/features/material-catalog/api';
import { formatCurrency } from '@/lib/formatters';

interface CatalogPickerDialogProps {
  categoryReferenceId?: string;
  onPick: (item: MaterialCatalogItem) => void;
}

// Catálogo de materiales del backend (GET /material-catalog, solo ítems activos) para precargar
// descripción y precio de un renglón MATERIAL. El profesional puede editar el precio después: el
// `defaultPrice` es una referencia, no un tope.
export function CatalogPickerDialog({
  categoryReferenceId,
  onPick,
}: CatalogPickerDialogProps) {
  const t = useTranslations('budgets.catalog');
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const { data, isPending, isError, refetch } = useMaterialCatalogQuery({
    page: 1,
    pageSize: 100,
    categoryReferenceId,
  });

  const items = (data?.data ?? []).filter(
    (item) =>
      item.isActive && item.name.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="sm">
            <BookOpen />
            {t('trigger')}
          </Button>
        }
      />
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <Input
          aria-label={t('search')}
          placeholder={t('search')}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        {isPending ? (
          <Skeleton className="h-40" />
        ) : isError ? (
          <EmptyState
            variant="error"
            title={t('loadError')}
            action={{ label: t('retry'), onClick: () => void refetch() }}
          />
        ) : items.length === 0 ? (
          <EmptyState
            variant={filter ? 'no-results' : 'empty'}
            title={filter ? t('noResults') : t('empty')}
            description={filter ? undefined : t('emptyHint')}
          />
        ) : (
          <ul className="flex flex-col divide-y">
            {items.map((item) => (
              <li
                key={item.referenceId}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-sm font-medium">
                    {item.name}
                  </span>
                  <span className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant="secondary">
                      {t(`tier.${item.qualityTier}`)}
                    </Badge>
                    {formatCurrency(item.defaultPrice)} / {item.unit}
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  aria-label={t('addNamed', { name: item.name })}
                  onClick={() => {
                    onPick(item);
                    setOpen(false);
                  }}
                >
                  {t('add')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
