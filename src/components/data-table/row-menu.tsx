'use client';

import { MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Acción secundaria de una fila. `href` navega; `onSelect` ejecuta (abrir un diálogo, etc.).
export interface DataTableRowMenuItem {
  label: ReactNode;
  href?: string;
  onSelect?: () => void;
  destructive?: boolean;
}

interface RowMenuProps {
  triggerLabel: string;
  viewLabel: string;
  href?: string;
  items?: DataTableRowMenuItem[];
}

// Menú `⋯` de la fila (estilo Stripe): "Ver detalle" (si la fila navega) + acciones secundarias.
// También es el camino accesible por teclado al detalle, ya que el click en la fila no lo es.
// El `<a data-row-link>` oculto es lo que clickea la fila: así la navegación pasa por next/link
// (client-side) sin necesitar `useRouter` acá.
export function RowMenu({
  triggerLabel,
  viewLabel,
  href,
  items,
}: RowMenuProps) {
  return (
    <>
      {href && (
        <Link
          href={href}
          data-row-link
          tabIndex={-1}
          aria-hidden
          className="sr-only"
        >
          {viewLabel}
        </Link>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={triggerLabel}>
              <MoreHorizontal aria-hidden />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          {href && (
            <DropdownMenuItem render={<Link href={href}>{viewLabel}</Link>} />
          )}
          {items?.map((item, index) =>
            item.href ? (
              <DropdownMenuItem
                key={index}
                variant={item.destructive ? 'destructive' : 'default'}
                render={<Link href={item.href}>{item.label}</Link>}
              />
            ) : (
              <DropdownMenuItem
                key={index}
                variant={item.destructive ? 'destructive' : 'default'}
                onClick={item.onSelect}
              >
                {item.label}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
